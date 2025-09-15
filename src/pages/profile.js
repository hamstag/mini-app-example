import { apiClient } from "../api/apiClient.js";
import { sendMessageToFlutter } from "../flutterBridge.js";

export const profilePage = `
  <div x-data="profilePage()">
    <h2 class="text-xl font-semibold mb-4">Profile Settings</h2>
    <form @submit.prevent="saveProfile">
      <div class="mb-4">
        <label class="block text-sm text-gray-700">Name</label>
        <input type="text" x-model="profile.name" class="w-full border px-3 py-2 rounded" />
      </div>
      <div class="mb-4">
        <label class="block text-sm text-gray-700">Email</label>
        <input type="email" x-model="profile.email" class="w-full border px-3 py-2 rounded" />
      </div>
      <button type="button" @click="loadProfile()">Load Profile</button>
      <button type="submit" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Save</button>
      <p x-show="saved" class="text-green-600 mt-3">Profile saved!</p>
    </form>
  </div>
`;

window.profilePage = function () {
  return {
    profile: {
      name: localStorage.getItem("name") || "",
      email: localStorage.getItem("email") || "",
    },
    saved: false,
    async loadProfile() {
      try {
        const res = await apiClient.get("/profile");
        if (res.ok) {
          this.profile = await res.json();
        } else {
          console.error("Failed to load profile", res.status);
        }
      } catch (err) {
        console.error(err);
      }
    },
    saveProfile() {
      localStorage.setItem("name", this.profile.name);
      localStorage.setItem("email", this.profile.email);
      this.saved = true;

      sendMessageToFlutter(
        JSON.stringify({
          type: "profile_saved",
          data: this.profile,
        }),
      );
    },
    disconnect() {
      console.log("Profile page cleaned up");
    },
  };
};
