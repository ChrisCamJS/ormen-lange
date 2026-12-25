import { NavLink } from 'react-router-dom';

const links = [
  { id: 1, title: 'Home', path: '/' },
  { id: 2, title: 'About', path: '/about' },
  { id: 3, title: 'Contact', path: '/contact' },
];

export default function Nav() {
  return (
    <nav aria-label="Secondary navigation" className="bg-surface border-b border-border py-2">
      <ul className="flex justify-center gap-8">
        {links.map((link) => (
          <li key={link.id}>
            <NavLink
              to={link.path}
              className={({ isActive }) =>
                isActive
                  ? 'text-primary font-semibold no-underline'
                  : 'text-text-muted font-semibold hover:text-primary transition-colors'
              }
            >
              {link.title}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
