import React from 'react';
import styles from './TupaStyles.module.css';

const ZoomControls = ({ 
  zoomLevel, 
  onZoomIn, 
  onZoomOut, 
  onZoomReset, 
  onZoomChange 
}) => {
  return (
    <div className={`${styles.zoomControlsPanel} no-print`}>
      <div className={styles.zoomSliderContainer}>
        <span className={styles.zoomPercentage}>{Math.round(zoomLevel * 100)}%</span>
        <input
          type="range"
          className={styles.zoomSlider}
          min="0.5"
          max="2"
          step="0.1"
          value={zoomLevel}
          onChange={(e) => onZoomChange(parseFloat(e.target.value))}
        />
      </div>
      <div className={styles.zoomButtons}>
        <button onClick={onZoomOut} className={styles.zoomButton}>-</button>
        <button onClick={onZoomReset} className={styles.zoomButton}>Restaurar</button>
        <button onClick={onZoomIn} className={styles.zoomButton}>+</button>
      </div>
    </div>
  );
};

export default ZoomControls;