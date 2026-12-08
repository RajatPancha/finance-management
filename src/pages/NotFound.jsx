import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import EmptyState from '../components/common/EmptyState.jsx';
import Button from '../components/common/Button.jsx';

export default function NotFound() {
  return (
    <div className="glass-card">
      <EmptyState
        icon={Compass}
        title="404 - Page not found"
        message="The page you are looking for does not exist or has been moved."
        action={<Link to="/"><Button variant="primary">Back to dashboard</Button></Link>}
      />
    </div>
  );
}
