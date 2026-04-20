import { motion } from 'framer-motion';

const StatsCard = ({ title, value, subtitle, icon }) => (
  <motion.article
    className="stats-card glass-card"
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35 }}
  >
    <header className="stats-header">
      <p>{title}</p>
      <span className="stats-icon" aria-hidden="true">
        {icon}
      </span>
    </header>

    <h3>{value}</h3>
    {subtitle ? <p className="stats-subtitle">{subtitle}</p> : null}
  </motion.article>
);

export default StatsCard;
