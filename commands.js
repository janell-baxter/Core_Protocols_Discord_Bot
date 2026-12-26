//*********************** BASIC FUNCTIONALITY *************************//
import { DiscordRequest } from "./utils.js";

export async function HasGuildCommands(appId, guildId, commands) {
  if (!appId || !guildId) {
    console.warn("Skipping guild command registration: APP_ID or GUILD_ID is not configured");
    return;
  }
  const results = await Promise.allSettled(
    commands.map((command) => HasGuildCommand(appId, guildId, command))
  );
  const failures = results.filter((result) => result.status === "rejected");
  if (failures.length > 0) {
    for (const failure of failures) {
      console.error("Guild command registration failed", {
        message: failure.reason?.message ?? "Unknown error",
      });
    }
  }
}

// Checks for a command
async function HasGuildCommand(appId, guildId, command) {
  // API endpoint to get and post guild commands
  const endpoint = `applications/${appId}/guilds/${guildId}/commands`;
  const res = await DiscordRequest(endpoint, { method: "GET" });
  const data = await res.json();
  if (!Array.isArray(data)) {
    throw new Error("Discord returned an invalid guild command list");
  }
  const installedNames = data.map((c) => c.name);
  if (!installedNames.includes(command.name)) {
    console.log(`Installing "${command.name}"`);
    await InstallGuildCommand(appId, guildId, command);
  } else {
    console.log(`"${command.name}" command already installed`);
  }
}
// Command installation
export async function InstallGuildCommand(appId, guildId, command) {
  // API endpoint to get and post guild commands
  const endpoint = `applications/${appId}/guilds/${guildId}/commands`;
  await DiscordRequest(endpoint, { method: "POST", body: command });}


//*********************** CUSTOM CODE *************************//

// -----------------------------------
// Core Protocols
// -----------------------------------

export const DECIDER_COMMAND = {
  name: "decider",
  description: "Decider: Immediately and unanimously move your team towards results",
  type: 1,
};
export const PROPOSAL_COMMAND = {
  name: "propose",
  description: "Decider: Immediately and unanimously move your team towards results",
  type: 1,
};

export const CHECK_IN_COMMAND = {
  name: "checkin",
  description: "Check In: Disclose emotional state and confirm you are adhering to the Core Commitments.",
  type: 1,
};

export const CHECK_OUT_COMMAND = {
  name: "checkout",
  description: "Check Out: Check Out when you are aware that you cannot maintain the Core Commitments.",
  type: 1,
};


// -----------------------------------
// Support (links to learn more)
// -----------------------------------

export const LEARN_COMMAND = {
  name: "learn",
  description: "Learn tools for high performance teamwork.",
  type: 1,
};
