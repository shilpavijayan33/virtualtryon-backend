import Link from "next/link";
import { ProfilePageContent } from "../../components/profile-page-content";
import { getCustomerProfile } from "../../lib/profile-api";

export default async function ProfilePage() {
  const { profile, isAuthenticated } = await getCustomerProfile();

  return (
    <main className="storefront-shell">
      <section className="section-stack">
        <div className="section-header">
          <div>
            <p className="eyebrow">Profile</p>
            <h1>Customer Setup</h1>
            <p className="lead section-lead">
              Manage the saved image and size preferences used by the virtual
              try-on flow.
            </p>
          </div>
        </div>

        {!isAuthenticated || !profile ? (
          <section className="panel-card empty-state">
            <h2>Sign in to manage your profile</h2>
            <p>The try-on flow needs a customer session and a saved image.</p>
            <Link className="cta-button link-button" href="/checkout">
              Sign in or create account
            </Link>
          </section>
        ) : (
          <ProfilePageContent profile={profile} />
        )}
      </section>
    </main>
  );
}
