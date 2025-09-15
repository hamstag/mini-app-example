export const homePage = `
  <div x-data="homePage()">
    <h1 class="text-3xl font-bold mb-4">Home</h1>
    <button @click="count++" class="px-4 py-2 bg-blue-500 text-white rounded">
      Clicked <span x-text="count"></span> times
    </button>
    <button @click="sayHello()" class="px-4 py-2 bg-blue-500 text-white rounded">
      Say Hello to flutter
    </button>
  </div>
`;

const pageStates = {
  home: null,
};

window.homePage = function () {
  return {
    count: 0,

    init() {
      // Store this instance globally so receiveDataFromFlutter can access it
      window.homeSettingInstance = this;

      if (pageStates.home) {
        this.count = pageStates.home.count;
      }
    },

    sayHello() {
      if (window.HelloChannel) {
        HelloChannel.postMessage("Hello from JS");
      } else {
        console.log("HelloChannel not available");
      }
    },

    plus() {
      this.count++;
    },
    disconnect() {
      console.log("Home page cleaned up");
      pageStates.home = {
        count: this.count,
      };
    },
  };
};

window.receiveDataFromFlutter = function (data) {
  const parsed = typeof data === "string" ? JSON.parse(data) : data;

  console.log("Received from Flutter:", parsed);

  if (window.homeSettingInstance) {
    // Reactive Alpine update
    window.homeSettingInstance.count = parsed.count;

    // Optional: increment again
    // window.homeSettingInstance.plus();
  }
};
