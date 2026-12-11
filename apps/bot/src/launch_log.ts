import { EmbedBuilder, WebhookClient } from "discord.js";
import type { loadBotEnv } from "@/bot/env";
import { t } from "@/bot/i18n";

export const sendLaunchLog = async ({
  COMMIT_HASH,
  LOG_WEBHOOK,
}: ReturnType<typeof loadBotEnv>): Promise<void> => {
  if (!LOG_WEBHOOK) return;

  const embed = new EmbedBuilder()
    .setTitle(t("launchLog.title"))
    .setDescription(t("launchLog.description", { commitHash: COMMIT_HASH }))
    .setTimestamp();

  const webhook = new WebhookClient({ url: LOG_WEBHOOK });
  await webhook.send({ embeds: [embed] });
  webhook.destroy();
};
