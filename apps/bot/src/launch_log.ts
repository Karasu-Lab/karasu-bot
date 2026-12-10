import { type Client, EmbedBuilder } from "discord.js";
import type { loadBotEnv } from "@/bot/env";

export const sendLaunchLog = async (
  client: Client,
  {
    COMMIT_HASH,
    GUILD_ID,
    LAUNCH_LOG_CHANNEL_ID,
  }: ReturnType<typeof loadBotEnv>,
): Promise<void> => {
  const channel = client.guilds.cache
    .get(GUILD_ID)
    ?.channels.cache.get(LAUNCH_LOG_CHANNEL_ID);
  if (!channel?.isSendable()) return;

  const embed = new EmbedBuilder()
    .setTitle("ログ")
    .setDescription(
      `起動が完了しました。\n\`-# コミットハッシュ：${COMMIT_HASH}\``,
    )
    .setTimestamp();

  await channel.send({ embeds: [embed] });
};
