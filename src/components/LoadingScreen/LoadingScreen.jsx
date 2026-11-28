import LoadingLogo from "../LoadingLogo/LoadingLogo";
import "./LoadingScreen.css";

const SPLASH_MESSAGES = [
  "Initializing portfolio...",
  "Gathering data assets...",
  "Preparing experience...",
  "Powering up systems..."
];

const LoadingScreen = () => {
  return (
    <div id="loading-screen">
      <div className="blueprint-grid loading-pulse" aria-hidden="true" />
      <div className="blueprint-grid loading-pulse loading-pulse-late" aria-hidden="true" />
      <LoadingLogo isMajor={true} textArray={SPLASH_MESSAGES} />
    </div>
  );
}

export default LoadingScreen;