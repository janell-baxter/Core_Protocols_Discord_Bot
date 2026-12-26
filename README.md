# Core Protocols Discord Bot

A Discord app for facilitating the [Core Protocols](https://mccarthyshow.com/the-core/) without retaining emotional disclosures or proposal content.

The bot implements slash commands, Discord components, and HTTP interaction responses using Express and the Discord Interactions library.

## Privacy Statement
This bot does not independently store emotional disclosures, proposal content, or interaction tokens. Completed Check Ins and proposals are posted to Discord and remain subject to the server's message retention policies and Discord's privacy practices.

## Available Commands

| Command | Description |
| --- | --- |
| `/learn` | Displays links to Core Protocols resources, including Check In, Check Out, and Decider. |
| `/checkin` | Opens an emotion selection menu. The response lists the selected emotions and the member who checked in. |
| `/checkout` | Opens a button that records the member as checked out. |
| `/decider` | Opens a proposal modal for starting a Decider. |
| `/propose` | Alias for the `/decider` proposal flow. |

The bot automatically tries to register guild slash commands when it starts. It can run the Decider flow from either `/decider` or `/propose`.

## Prerequisites

- Node.js 24
- A Discord application and bot
- A public HTTPS URL that accepts Discord interaction requests
- Permission to install commands in a Discord guild

## Setup

1. Create a Discord application and bot in the [Discord Developer Portal](https://discord.com/developers/docs/getting-started).
2. Install dependencies:

   ```sh
   npm ci
   ```

3. Set the following environment variables:

   | Variable | Purpose |
   | --- | --- |
   | `APP_ID` | Discord application ID used to register guild commands. |
   | `GUILD_ID` | Guild ID where commands are registered. |
   | `DISCORD_TOKEN` | Bot token used for Discord API requests. |
   | `PUBLIC_KEY` | Discord public key used to verify interaction signatures. |
   | `PORT` | Optional HTTP port; defaults to `3000`. |

4. Configure the Discord application's interaction endpoint URL as:

   ```text
   https://your-host.example/interactions
   ```

5. Start the app:

   ```sh
   npm start
   ```
6. Add the bot to your Discord server.
   
On startup, the app listens on the configured port and checks whether the configured guild commands are already installed. Missing commands are installed through the Discord API.

## Project Structure

```text
app.js        Express server and Discord interaction handlers
app.test.js   Unit tests for interaction helpers
commands.js   Guild slash-command definitions and registration helpers
utils.js      Discord signature verification and API utilities
package.json  Dependencies and npm scripts
README.md     Project documentation
```

## Development

Check JavaScript syntax:

```sh
npm run check
```

Run the unit tests:

```sh
npm test
```

The interaction handlers include:

- Discord Ed25519 signature verification
- PING/PONG verification responses
- Slash command responses
- A four-emotion Check In selection menu
- A Check Out button
- A required Decider proposal modal
- User mention restrictions for returned messages
- Missing-user, missing-emotion, and unsupported-interaction validation

## Customization

- Update slash-command names and descriptions in `commands.js`.
- Update the emotion options or interaction payloads in `app.js`.
- Update Discord signature verification and API request behavior in `utils.js`.
- Update the resource links displayed by `/learn` in `app.js`.

## Credits
This project was built using the [example discord app](https://github.com/discord/discord-example-app) provided by [Shay DeWael](https://github.com/shaydewael) as a starting point.

## License

This project is released under the GPLv3 license. See [GPLv3](https://choosealicense.com/licenses/gpl-3.0/) for details.
