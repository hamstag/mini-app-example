import aboutRaw from "./about.html?raw";
export const aboutPage = aboutRaw;

window.aboutPage = function () {
  let interval;

  return {
    data: null,

    init() {
      interval = setInterval(() => console.log("Polling..."), 1000);
    },

    disconnect() {
      clearInterval(interval);
      console.log("About page cleaned up");
    },
  };
};
