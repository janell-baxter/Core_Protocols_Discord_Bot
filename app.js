import express from "express";
import {
  InteractionType,
  InteractionResponseType,
  MessageComponentTypes,
  ButtonStyleTypes,
} from "discord-interactions";
import { VerifyDiscordRequest } from "./utils.js";
import {
  DECIDER_COMMAND,
  CHECK_IN_COMMAND,
  CHECK_OUT_COMMAND,
  LEARN_COMMAND,
  PROPOSAL_COMMAND,
  HasGuildCommands,
} from "./commands.js";
import { pathToFileURL } from "node:url";

function validateServerConfig() {
  const publicKey = process.env.PUBLIC_KEY;
  if (!/^[a-f0-9]{64}$/i.test(publicKey ?? "")) {
    throw new Error(
      "PUBLIC_KEY must be a valid Discord public key"
    );
  }
  for (const [name, value] of [
    ["APP_ID", process.env.APP_ID],
    ["GUILD_ID", process.env.GUILD_ID],
  ]) {
    if (value !== undefined && value !== "" && !DISCORD_SNOWFLAKE.test(value)) {
      throw new Error(`${name} must be a valid Discord snowflake`);
    }
  }
}
const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json({
  limit: "100kb",
  verify: VerifyDiscordRequest(process.env.PUBLIC_KEY),
}));
const MAX_PROPOSAL_LENGTH = 1500;
const DISCORD_SNOWFLAKE = /^\d{17,20}$/;

export function getInteractionUserId(interaction) {
  const userId = interaction.member?.user?.id ?? interaction.user?.id ?? null;
  return DISCORD_SNOWFLAKE.test(userId ?? "") ? userId : null;
}

export function formatCheckinValues(values) {
  if (!Array.isArray(values) || values.length === 0) return "";
  if (values.length === 1) return values[0];
  if (values.length === 2) return `${values[0]} and ${values[1]}`;
  return `${values.slice(0, -1).join(", ")}, and ${values.at(-1)}`;
}

const VALID_EMOTIONS = new Set([
  "😡 mad",
  "😭 sad",
  "😄 glad",
  "😨 afraid"
]);

export function isValidCheckinValues(values) {
  return (
    Array.isArray(values) &&
    values.length >= 1 &&
    values.length <= VALID_EMOTIONS.size &&
    new Set(values).size === values.length &&
    values.every(value => VALID_EMOTIONS.has(value))
  );
}

app.post("/interactions", (req, res) => {
  const { type, data } = req.body;

  if (type === InteractionType.PING) {
    return res.send({ type: InteractionResponseType.PONG });
  }

  if (type === InteractionType.APPLICATION_COMMAND) {
    const name = data?.name;

    if (name === "decider" || name === "propose") {
      return res.send({
        type: InteractionResponseType.APPLICATION_MODAL,
        data: {
          custom_id: "decider_proposal",
          title: "Decider Protocol",
          components: [{
            type: MessageComponentTypes.ACTION_ROW,
            components: [{
               type: MessageComponentTypes.INPUT_TEXT,
                custom_id: "proposal",
                style: 2,
                label: "Complete this sentence: I propose ... ",
                required: true,
                min_length: 1,
                max_length: MAX_PROPOSAL_LENGTH
            }],
          }],
        },
      });
    }

    if (name === "learn") {
      return res.send({
        type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          content: "Learn more about...",
          components: [{
            type: MessageComponentTypes.ACTION_ROW,
            components: [
              { type: MessageComponentTypes.BUTTON, url: "https://mccarthyshow.com/the-core/", label: "Core Protocols", style: ButtonStyleTypes.LINK },
              { type: MessageComponentTypes.BUTTON, url: "https://greatness.rocks/check-in-for-optimal-team-performance/", label: "Check In", style: ButtonStyleTypes.LINK },
              { type: MessageComponentTypes.BUTTON, url: "https://greatness.rocks/check-out/", label: "Check Out", style: ButtonStyleTypes.LINK },
              { type: MessageComponentTypes.BUTTON, url: "https://greatness.rocks/decider/", label: "Decider", style: ButtonStyleTypes.LINK },
            ],
          }],
        },
      });
    }

    if (name === "checkin") {
      return res.send({
        type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          content: "",
          tts: false,
          components: [{
            type: MessageComponentTypes.ACTION_ROW,
            components: [{
              custom_id: "checkin_protocol",
              placeholder: "✔️ Choose emotions. You can select more than one.",
              options: [
                { label: "Mad", value: "😡 mad", emoji: { id: null, name: "😡" }, default: false },
                { label: "Sad", value: "😭 sad", emoji: { id: null, name: "😭" }, default: false },
                { label: "Glad", value: "😄 glad", emoji: { id: null, name: "😄" }, default: false },
                { label: "Afraid", value: "😨 afraid", emoji: { id: null, name: "😨" }, default: false },
              ],
              min_values: 1,
              max_values: 4,
              type: 3,
            }],
          }],
          allowed_mentions: { replied_user: false, parse: [] },
          embeds: [{
            type: "rich",
            title: "Check In Protocol",
            description: "Use Check In to begin meetings, or anytime it would add more value to the current team interactions.",
            color: 0x00ffff,
          }],
        },
      });
    }

    if (name === "checkout") {
      return res.send({
        type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          content: "Your presence signifies engagement. Check Out when you cannot maintain the Core Commitments.",
          components: [{
            type: MessageComponentTypes.ACTION_ROW,
            components: [{
              type: MessageComponentTypes.BUTTON,
              custom_id: "checkout_protocol",
              label: "Check Out",
              style: ButtonStyleTypes.PRIMARY,
            }],
          }],
        },
      });
    }
  }

  if (type === InteractionType.MESSAGE_COMPONENT) {
    const userId = getInteractionUserId(req.body);
    if (!userId) return res.status(400).send({ error: "Missing interaction user" });

    if (data?.custom_id === "checkout_protocol") {
      return res.send({
        type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          content: `<@${userId}> checked out.`,
          allowed_mentions: {
            parse: [],
            users: [userId]
           },
        },
      });
    }

  if (data?.custom_id === "checkin_protocol") {
    // Validate the selected emotions
    if (!isValidCheckinValues(data.values)) {
      return res.status(400).json({
        error: "Invalid Check In selection"
      });
    }
  
    // Format the validated emotions
    const checkinValues = formatCheckinValues(data.values);
  
    // Send the Check In response
    return res.send({
      type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
      data: {
        content: `<@${userId}> checked in: ${checkinValues}`,
        allowed_mentions: {
          parse: [],
          users: [userId]
        }
      }
    });
  }
  }

  if (type === InteractionType.APPLICATION_MODAL_SUBMIT) {
    const userId = getInteractionUserId(req.body);
    if (!userId) return res.status(400).send({ error: "Missing interaction user" });

    if (data?.custom_id === "decider_proposal") {
      const proposalText = (data.components ?? [])
        .flatMap((action) => action.components ?? [])
        .map((component) => component.value?.trim())
        .filter(Boolean)
        .join("\n");

      if (!proposalText) return res.status(400).send({ error: "Proposal text is required" });
      if (proposalText.length > MAX_PROPOSAL_LENGTH) {
        return res.status(400).json({
          error: "Invalid proposal length"
        });
      }

      return res.send({
        type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          content:
            `<@${userId}> has initiated a Decider. ` +
            "Respond with 👍 thumbs up or 👎 thumbs down.\n\n" +
            `<@${userId}> proposes ${proposalText}`,
          allowed_mentions: { parse: [], users: [userId], roles: [] },
        },
      });
    }
  }

  return res.status(400).send({ error: "Unsupported interaction" });
});

app.use((error, req, res, next) => {
  const status = error.status ?? 500;

  console.error("Interaction request failed", {
    status,
    type: error.type ?? "application.error"
  });

  if (res.headersSent) {
    return next(error);
  }

  return res.status(status).json({
    error: status >= 500
      ? "Internal server error"
      : "Invalid request"
  });
});

export { app };

if (process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href) {
  validateServerConfig();
  app.listen(PORT, () => {
  console.log("Listening on port", PORT);
    void HasGuildCommands(process.env.APP_ID, process.env.GUILD_ID, [
      DECIDER_COMMAND,
      CHECK_IN_COMMAND,
      CHECK_OUT_COMMAND,
      LEARN_COMMAND,
      PROPOSAL_COMMAND,
    ]);
  });
}
