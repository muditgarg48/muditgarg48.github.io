import React, { memo } from 'react';
import './FloatingButton.css';

const FloatingButton = ({
  onClick,
  onPointerEnter,
  onFocus,
  isVisible = true,
  text = "A.L.F.R.E.D.",
  hint,
  title,
  className = ''
}) => {
  if (!isVisible) return null;

  const buttonTitle = title || text;

  return (
    <button
      type="button"
      className={`alfred-ribbon ${className}`}
      onClick={onClick}
      onPointerEnter={onPointerEnter}
      onFocus={onFocus}
      title={buttonTitle}
      aria-label={buttonTitle}
    >
      {hint && <span className="alfred-ribbon-hint" aria-hidden="true">{`// ${hint}`}</span>}
      <span className="alfred-ribbon-command">
        <span className="alfred-ribbon-prompt" aria-hidden="true">&gt;</span>
        {text && <span className="alfred-ribbon-label">{text}</span>}
      </span>
    </button>
  );
};

export default memo(FloatingButton);
