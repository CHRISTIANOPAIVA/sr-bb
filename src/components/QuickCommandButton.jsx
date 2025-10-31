import React from 'react';

const QuickCommandButton = ({ icon: Icon, label, command, onClick }) => (
  <button
    type="button"
    className="command-button"
    onClick={() => onClick(command)}
    aria-label={label}
    title={label}
  >
    <Icon size={18} />
    <span>{label}</span>
  </button>
);

export default QuickCommandButton;
