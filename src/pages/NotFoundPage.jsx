import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <section className="not-found glass-card">
    <p className="kicker">404</p>
    <h2>Page not found</h2>
    <p>The destination you requested does not exist.</p>
    <Link to="/" className="btn gold">
      Back to Dashboard
    </Link>
  </section>
);

export default NotFoundPage;
