// PROTOTYPE stub: a target for the profile picker's "Profile" link. Read-only until a picker variant is chosen.
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/profile")({
  head: () => ({ meta: [{ title: "Profile | Budget for Your Belly" }] }),
  component: Profile,
});

function Profile() {
  const { user } = Route.useRouteContext();
  return (
    <main className="page narrow">
      <h1>Profile</h1>
      <section className="card">
        <dl className="sum">
          <div><dt>Name</dt><dd>{user.name}</dd></div>
          <div><dt>Email</dt><dd>{user.email}</dd></div>
        </dl>
      </section>
      <p className="muted small">
        Prototype page: editing your name, email and password would go here. <Link to="/setup">Settings</Link> holds the budget.
      </p>
    </main>
  );
}
