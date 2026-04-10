import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { TryOnService } from "./tryon.service";

@Injectable()
export class TryOnWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TryOnWorkerService.name);
  private readonly pollIntervalMs = Number(
    process.env.TRYON_WORKER_POLL_INTERVAL_MS ?? "2000",
  );
  private readonly staleSweepIntervalMs = Number(
    process.env.TRYON_STALE_SWEEP_INTERVAL_MS ?? "15000",
  );
  private timer: NodeJS.Timeout | null = null;
  private isRunning = false;
  private isShuttingDown = false;
  private lastStaleSweepAt = 0;

  constructor(private readonly tryOnService: TryOnService) {}

  onModuleInit() {
    this.scheduleNextPoll();
  }

  onModuleDestroy() {
    this.isShuttingDown = true;

    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private scheduleNextPoll(delayMs = this.pollIntervalMs) {
    if (this.isShuttingDown) {
      return;
    }

    this.timer = setTimeout(async () => {
      await this.pollQueue();
    }, delayMs);
  }

  private async pollQueue() {
    if (this.isRunning || this.isShuttingDown) {
      this.scheduleNextPoll();
      return;
    }

    this.isRunning = true;

    try {
      if (
        Date.now() - this.lastStaleSweepAt >= this.staleSweepIntervalMs
      ) {
        const recoveredCount =
          await this.tryOnService.requeueStaleProcessingRequests();

        if (recoveredCount > 0) {
          this.logger.warn(
            `Re-queued ${recoveredCount} stale try-on request(s)`,
          );
        }

        this.lastStaleSweepAt = Date.now();
      }

      let processed = false;

      do {
        processed = await this.tryOnService.processNextQueuedRequest();
      } while (processed && !this.isShuttingDown);
    } catch (error) {
      this.logger.error(
        error instanceof Error
          ? error.message
          : "Try-on worker poll failed unexpectedly",
      );
    } finally {
      this.isRunning = false;
      this.scheduleNextPoll();
    }
  }
}
