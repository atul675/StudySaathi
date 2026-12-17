import React from "react";

function PageAtmosphere({ scene }) {
  return (
    <div className={`page-atmosphere scene-${scene}`} aria-hidden="true">
      <div className="atmosphere-field" />
      <div className="atmosphere-orbit atmosphere-orbit-one"><span /></div>
      <div className="atmosphere-orbit atmosphere-orbit-two"><span /></div>
      <div className="atmosphere-orbit atmosphere-orbit-three"><span /></div>
      {scene === "robot" && (
        <div className="atmosphere-robot">
          <span className="robot-antenna" />
          <span className="robot-head"><i /><i /></span>
          <span className="robot-body" />
          <span className="robot-arm robot-arm-left" />
          <span className="robot-arm robot-arm-right" />
        </div>
      )}
      {scene === "focus" && <div className="atmosphere-focus-ring"><span /></div>}
      {scene === "planner" && <div className="atmosphere-calendar"><i /><i /><i /><i /><i /><i /></div>}
    </div>
  );
}

export default PageAtmosphere;
