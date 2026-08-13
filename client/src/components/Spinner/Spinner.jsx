import './Spinner.css';

const Spinner = () => {
  return (
    <div className="spinner-container">
      <div className="candle-spinner">
        <div className="flame">
          <div className="flame-inner"></div>
        </div>
        <div className="candle-body"></div>
      </div>
      <p className="spinner-text">Loading...</p>
    </div>
  );
};

export default Spinner;
