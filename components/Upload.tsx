'use client';

/* eslint-disable no-unexpected-multiline */
/* eslint-disable no-mixed-spaces-and-tabs */
import React from "react";
import Utils from "./utils";
import { Unzip, AsyncUnzipInflate, type UnzipFile } from "fflate";
import { Transition, Dialog, DialogBackdrop } from "@headlessui/react";
import { ReactElement } from "react";
import Features from "./json/features.json";
import EventsJSON from "./json/events.json";
import { ToastContainer, toast } from "react-toastify";
import Header from "./Header";
import BitField from "./utils/Bitfield";
import Privacy from "./privacy";
import Alerts from "./Alerts";
import moment from "moment";
import chalk from "chalk";
import { Line } from "rc-progress";
import { SnackbarProvider } from "notistack";
import {
  dataExtractedAtom,
  defaultOptionAtom,
  selectedFeaturesAtom,
  oldSelectedAtom,
} from "./atoms/data";
import { useAtom } from "jotai";
import dynamic from "next/dynamic";
import { Suspense } from "react";
import Link from "next/link";
import { IconArrowRight, IconLoader2, IconShieldCheck, IconUpload } from "@tabler/icons-react";
import Loading from "./Loading";

interface IObjectKeys {
  [key: string]: any;
}

interface objectInterface extends IObjectKeys {
  bots?: any;
  user?: any;
  settings?: any;
  connections?: any;
  payments?: any;
  messages?: any;
  guilds?: any;
  other?: any;
}

const DynamicComponent = dynamic(() => import("./Data"), {
  ssr: false,
  loading: () => <SnackbarProvider><Loading skeleton={true} /></SnackbarProvider>,
});

export default function Upload(): ReactElement<any> {
  const [dragging, setDragging] = React.useState(false);
  const [error, setError] = React.useState<String | boolean | null>(null);
  const [loading, setLoading] = React.useState<String | boolean | null>(null);
  const [saveToDevice, setSaveToDevice] = React.useState<boolean>(false);
  const [percent, setPercent] = React.useState<number>(0);
  const [dataExtracted, setDataExtracted] = useAtom(dataExtractedAtom);
  const [defaultOptions] = useAtom(defaultOptionAtom);
  const [oldSelected, setOldSelected] = useAtom(oldSelectedAtom);
  const [selectedFeatures, setSelectedFeatures] = useAtom(selectedFeaturesAtom);

  React.useEffect(() => {
    async function validateData_(obj: any, data_d: any) {
      const validateOptions = await Utils.validateOptions(obj, data_d);
      if (!validateOptions) return;
      setSelectedFeatures(data_d);
    }

    const itm = localStorage.getItem("defaultOptions_enabled");
    if (itm === "true") {
      setSaveToDevice(true);

      if (itm) {
        try {
          const data_d = JSON.parse(
            localStorage.getItem("defaultOptions") as any
          );
          if (!data_d) return;
          const obj: objectInterface = {
            bots: true,
            user: { premium_until: true, badges: true },
            settings: { appearance: true, recentEmojis: true },
            connections: true,
            payments: {
              total: true,
              transactions: true,
              giftedNitro: true,
            },
            messages: {
              topChannels: true,
              topDMs: true,
              topGuilds: true,
              topGroupDMs: true,
              characterCount: true,
              topCustomEmojis: true,
              topEmojis: true,
              hoursValues: true,
              oldestMessages: true,
              attachmentCount: true,
              mentionCount: true,
            },
            guilds: true,
            other: {
              showCurseWords: true,
              showDiscordLinks: true,
              showLinks: true,
              favoriteWords: true,
              oldestMessages: true,
              topEmojis: true,
              topCustomEmojis: true,
            },
            statistics: [],
          };

          validateData_(obj, data_d);
        } catch (e) {
          console.error(e);
          return;
        }
      }
    }
  }, [dataExtracted, setSelectedFeatures]);

  const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const [cancel, setCancel] = React.useState<boolean>(false);
  const [showLargeModal, setShowLargeModal] = React.useState<boolean>(false);

  const onUpload = (files: FileList | null) => {
    if (loading) {
      setCancel(true);
      return;
    }

    setCancel(false);
    setError(null);
    setDragging(false);

    const fileUploaded = files?.[0];
    if (!fileUploaded) return;
    const extension = fileUploaded.name.split(".").pop()?.toLowerCase();
    if (
      fileUploaded.type === "application/zip" ||
      fileUploaded.type === "application/x-zip-compressed" ||
      (!fileUploaded.type && extension === "zip")
    ) {
      // eslint-disable-next-line
      async function startUpload(fileUploaded: File) {
        const isDebug = localStorage.getItem("debug") === "true";
        const startTime = Date.now();

        if (isDebug) {
          setLoading(
            `Loading Package|||${isDebug ? "debug mode enabled" : ""}`
          );
          console.log(
            chalk.bold.blue(`[DEBUG] `) +
            chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
            `  ${chalk.yellow(`Loading in Debug Mode`)}`
          );
          await delay(2000);
        } else {
          setLoading("Loading Your Package");
          await delay(2000);
        }
        const reader = new Unzip();
        if (isDebug)
          console.log(
            chalk.bold.blue(`[DEBUG] `) +
            chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
            `  ${chalk.yellow(`Loading your package`)}`
          );
        if (isDebug) setLoading("Loading Package|||Registering Package");

        reader.register(AsyncUnzipInflate);
        if (isDebug)
          console.log(
            chalk.bold.blue(`[DEBUG] `) +
            chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
            `  ${chalk.yellow(`Package registered`)}`
          );

        const files: UnzipFile[] = [];

        reader.onfile = (f) => {
          return files.push(f);
        };

        if (!fileUploaded.stream) {
          setLoading(null);
          setError(
            "This browser is not supported. Try using Google Chrome instead."
          );
          return;
        }

        if (isDebug) {
          console.log(
            chalk.bold.blue(`[DEBUG] `) +
            chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
            `  ${chalk.yellow(`Initializing file reader`)}`
          );
          await delay(50);
          setLoading("Loading Package|||Initializing file reader");
        }

        const fileReader = fileUploaded.stream().getReader();
        // eslint-disable-next-line no-constant-condition
        while (true) {
          const { done, value } = await fileReader.read();
          if (done) {
            reader.push(new Uint8Array(0), true);
            break;
          }
          for (let i = 0; i < value.length; i += 65536) {
            reader.push(value.subarray(i, i + 65536));
          }
        }

        if (isDebug) {
          console.log(
            chalk.bold.blue(`[DEBUG] `) +
            chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
            `  ${chalk.yellow(`Checking package validity`)}`
          );
          await delay(50);
          setLoading("Loading Package|||Checking for Valid Package");
        } else await delay(100);

        const accountPath = "Account/user.json";
        const hasRootAccount = files.some((file) => file.name === accountPath);
        const wrappedAccounts = files.filter((file) =>
          /^[^/]+\/Account\/user\.json$/.test(file.name)
        );

        if (!hasRootAccount && wrappedAccounts.length === 1) {
          const folderPrefix = wrappedAccounts[0].name.split("/")[0] + "/";
          for (const file of files) {
            if (file.name.startsWith(folderPrefix)) {
              file.name = file.name.slice(folderPrefix.length);
            }
          }
        }

        const archivePaths = new Set(files.map((file) => file.name));

        if (!archivePaths.has(accountPath)) {
          setLoading(null);
          setError("This ZIP is missing Account/user.json. Include Account in your Discord data request.");
          return;
        }

        async function extractData(files: UnzipFile[], options: any) {
          if (isDebug)
            console.log(
              chalk.bold.blue(`[DEBUG] `) +
              chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
              `  ${chalk.yellow(`Preparing to extract Data`)}`
            );
          let data: objectInterface = {
            user: {
              id: null,
              username: null,
              discriminator: null,
              avatar: null,
              premium_until: null,
              flags: null,
              badges: [],
            },
            settings: {
              appearance: null,
              recentEmojis: null,
            },
            connections: null,
            bots: null,
            payments: {
              total: null,
              transactions: null,
              giftedNitro: null,
            },
            messages: {
              topChannels: [],
              topDMs: [],
              characterCount: null,
              messageCount: null,
              hoursValues: [],
              oldestMessages: [],
              topCustomEmojis: [],
              topEmojis: [],
            },
            guilds: null,
            statistics: {
              openCount: null,
              averageOpenCount: {
                day: null,
                week: null,
                month: null,
                year: null,
              },
              notificationCount: null,
              joinedVoiceChannelsCount: null,
              joinedCallsCount: null,
              reactionsAddedCount: null,
              messageEditCount: null,
              sendMessage: null,
              averageMessages: {
                day: null,
                week: null,
                month: null,
                year: null,
              },
            },
          };
          setDataExtracted({ ...data });

          setPercent(2);
          if (isDebug)
            console.log(
              chalk.bold.blue(`[DEBUG] `) +
              chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
              `  ${chalk.yellow(`Loading user information`)}`
            );

          setPercent(5);
          setLoading("Loading User Information|||");

          if (isDebug) {
            await delay(1000);
            console.log(
              chalk.bold.blue(`[DEBUG] `) +
              chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
              `  ${chalk.yellow(`Parsing Account/user.json`)}`
            );
          } else await delay(100);

          const userInformationData = JSON.parse(
            await Utils.readFile(accountPath, files)
          );
          const avatarHashesByUserId = new Map<string, string>();
          if (Array.isArray(userInformationData.relationships)) {
            userInformationData.relationships.forEach((relationship: any) => {
              const relationshipUser = relationship?.user;
              if (
                typeof relationshipUser?.id === "string" &&
                /^\d{16,32}$/.test(relationshipUser.id) &&
                typeof relationshipUser?.avatar === "string" &&
                /^(a_)?[a-f0-9]{32}$/i.test(relationshipUser.avatar)
              ) {
                avatarHashesByUserId.set(
                  relationshipUser.id,
                  relationshipUser.avatar
                );
              }
            });
          }

          if (isDebug) {
            console.log(
              chalk.bold.blue(`[DEBUG] `) +
              chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
              `  ${chalk.yellow(`Loading main information`)}`
            );

            setLoading("Loading User Information|||Loading Main Information");
          } else await delay(100);

          setPercent(6);
          if (userInformationData.id) {
            data.user.id = userInformationData.id;
            if (isDebug)
              console.log(
                chalk.bold.blue(`[DEBUG] `) +
                chalk.bold.cyan(
                  `[${moment(Date.now()).format("h:mm:ss a")}]`
                ) +
                `  ${chalk.yellow(
                  `Loaded user ID ${userInformationData.id}`
                )}`
              );
          } else throw new Error("User ID not found");

          const userId: any = data.user.id;

          if (userInformationData.username)
            data.user.username = userInformationData.username;
          if (userInformationData.discriminator) {
            let discriminator = userInformationData.discriminator;
            if (discriminator > 0 && discriminator < 10) {
              discriminator = "000" + discriminator;
            }
            data.user.discriminator = discriminator;
          }

          setPercent(8);
          if (isDebug)
            console.log(
              chalk.bold.blue(`[DEBUG] `) +
              chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
              `  ${chalk.yellow(
                `Loaded user ${userInformationData?.username}#${userInformationData?.discriminator}`
              )}`
            );

          if (userInformationData.avatar_hash)
            data.user.avatar = userInformationData.avatar_hash;

          if (isDebug)
            console.log(
              chalk.bold.blue(`[DEBUG] `) +
              chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
              `  ${chalk.yellow(
                `Loaded user avatar hash ${userInformationData?.avatar_hash}`
              )}`
            );

          setPercent(10);
          if (options.user.premium_until) {
            if (userInformationData.premium_until)
              data.user.premium_until = userInformationData.premium_until;
            if (isDebug)
              console.log(
                chalk.bold.blue(`[DEBUG] `) +
                chalk.bold.cyan(
                  `[${moment(Date.now()).format("h:mm:ss a")}]`
                ) +
                `  ${chalk.yellow(`Loaded user premium until`)}`
              );
          }
          setDataExtracted({ ...data });

          if (isDebug) {
            console.log(
              chalk.bold.blue(`[DEBUG] `) +
              chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
              `  ${chalk.yellow(`Preparing to load settings`)}`
            );
            await delay(400);
            setLoading(
              "Loading User Information|||Loading Setting Information"
            );
          } else await delay(100);
          setPercent(11);

          if (!isDebug) setLoading("Loading User Settings|||");
          if (
            userInformationData.settings &&
            userInformationData.settings.settings
          ) {
            if (options.settings.appearance) {
              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(`Loaded settings appearance`)}`
                );
              if (userInformationData.settings.settings.appearance)
                data.settings.appearance =
                  userInformationData.settings.settings.appearance;
            }

            // deprecated => Discord does not give accurate folder data.

            // if (options.settings.folderCount) {
            //   if (
            //     userInformationData.settings.settings.guildFolders &&
            //     userInformationData.settings.settings.guildFolders.folders
            //   )
            //     data.settings.folderCount =
            //       userInformationData.settings.settings.guildFolders.folders.filter(
            //         (s) => {
            //           return (
            //             s.guildIds &&
            //             s.guildIds.length > 0 &&
            //             s.guildIds.length !== 1 &&
            //             s.guildIds.length <= 4
            //           );
            //         }
            //       ).length;
            // }
          }

          if (isDebug) {
            console.log(
              chalk.bold.blue(`[DEBUG] `) +
              chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
              `  ${chalk.yellow(`Loading setting Frecency`)}`
            );
            await delay(700);
            setLoading("Loading User Information|||Loading Setting Frecency");
          } else await delay(100);
          setPercent(13);

          if (
            userInformationData.settings &&
            userInformationData.settings.frecency
          ) {
            if (options.settings.recentEmojis) {
              if (
                userInformationData.settings.frecency.emojiFrecency &&
                userInformationData.settings.frecency.emojiFrecency.emojis
              ) {
                const emojis: Array<any> = [];
                Object.keys(
                  userInformationData.settings.frecency.emojiFrecency.emojis
                ).forEach((key: any) => {
                  const key_e =
                    userInformationData.settings.frecency.emojiFrecency.emojis[
                    key
                    ];
                  emojis.push({
                    name: key,
                    count: key_e.totalUses,
                  });
                });

                data.settings.recentEmojis = emojis;
                if (isDebug)
                  console.log(
                    chalk.bold.blue(`[DEBUG] `) +
                    chalk.bold.cyan(
                      `[${moment(Date.now()).format("h:mm:ss a")}]`
                    ) +
                    `  ${chalk.yellow(
                      `Loaded ${emojis.length} recent emojis`
                    )}`
                  );
              }
            }
          }
          setDataExtracted({ ...data });

          setPercent(15);

          if (options.connections) {
            if (isDebug) {
              setLoading("Loading User Information|||Loading User Connections");
              await delay(600);
            } else {
              setLoading("Loading User Connections|||");
              await delay(100);
            }

            if (
              userInformationData.connections &&
              userInformationData.connections.length
            ) {
              if (
                Object.values(userInformationData.connections).filter(
                  (s: any): boolean => s.type !== "contacts"
                ).length
              ) {
                const cncs = Object.values(userInformationData.connections)
                  .filter((s: any): any => s.type !== "contacts")
                  .map((e: any): any => {
                    return {
                      type: e.type,
                      name: e.name,
                      visible: e.visibility === 0 ? false : true,
                      id: e.id,
                    };
                  });
                data.connections = cncs;
                if (isDebug)
                  console.log(
                    chalk.bold.blue(`[DEBUG] `) +
                    chalk.bold.cyan(
                      `[${moment(Date.now()).format("h:mm:ss a")}]`
                    ) +
                    `  ${chalk.yellow(`Loaded ${cncs.length} connections`)}`
                  );
              }
            }
          }
          setDataExtracted({ ...data });

          if (isDebug)
            console.log(
              chalk.bold.blue(`[DEBUG] `) +
              chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
              `  ${chalk.yellow(`Loading payments`)}`
            );
          setPercent(20);
          if (isDebug) {
            setLoading("Loading User Information|||Loading User Payments");
            await delay(700);
          } else {
            setLoading("Loading User Payments|||");
            await delay(100);
          }

          if (
            userInformationData.entitlements &&
            options.payments.giftedNitro
          ) {
            const gifted = Object.values(userInformationData.entitlements);
            if (gifted.length) {
              const types: any = {};
              gifted.forEach((e: any): any => {
                if (e.subscription_plan && e.subscription_plan.name) {
                  if (e.subscription_plan.name in types) {
                    types[e.subscription_plan.name] += 1;
                  } else {
                    types[e.subscription_plan.name] = 1;
                  }
                }
              });
              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(
                    `Loaded ${Object.keys(types).length} payments`
                  )}`
                );
              data.payments.giftedNitro = types;
            }
          }

          const confirmedPayments = (userInformationData?.payments || []).filter(
            (p: any): boolean => p.status === 1
          );
          if (confirmedPayments.length) {
            if (options.payments.total) {
              data.payments.total += confirmedPayments
                .map((p: any): number => p.amount / 100)
                .reduce((p: number, c: number): number => p + c);
            }

            if (options.payments.transactions) {
              const trns = confirmedPayments
                .sort(
                  (a: any, b: any): number =>
                    new Date(a.created_at).getTime() -
                    new Date(b.created_at).getTime()
                )
                .map((p: any): object => {
                  return {
                    information: p.description,
                    amount: p.amount / 100,
                    currency: p.currency,
                    date: p.created_at,
                  };
                });
              data.payments.transactions = trns;
              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(`Loaded ${trns.length} transactions`)}`
                );
            }
          }
          setDataExtracted({ ...data });

          setPercent(22);
          if (isDebug) {
            console.log(
              chalk.bold.blue(`[DEBUG] `) +
              chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
              `  ${chalk.yellow(`Loaded user information`)}`
            );
            setLoading("Loading User Information|||Loaded User Information");
            await delay(2000);
          } else await delay(100);
          const messagesREGEX = /^Messages\/(c)?([0-9]{16,32})\/channel\.json$/;
          const channelsIDFILE = files.filter((file) => messagesREGEX.test(file.name));

          if (archivePaths.has("Messages/index.json") && channelsIDFILE.length > 0) {
            await extractMessages();
          } else {
            data.messagesUnavailable = true;
          }

          async function extractMessages() {
            setPercent(25);
            setLoading("Loading Messages");
            if (isDebug) {
              console.log(
                chalk.bold.blue(`[DEBUG] `) +
                chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                `  ${chalk.yellow(
                  `Preparing to load messages [Messages/index.json]`
                )}`
              );
            } else await delay(100);

            setPercent(27);
            const userMessages = JSON.parse(
              await Utils.readFile("Messages/index.json", files, { debug: isDebug })
            );

            const isOldPackage = channelsIDFILE[0].name.match(messagesREGEX)?.[1] === undefined;

            const channelsIDs = channelsIDFILE
              .map((file: any) => {
                if (file && file?.name) {
                  const match = file.name.match(messagesREGEX);
                  return match ? match[2] : null;
                }
                return null;
              })
              .filter((id: any) => !!id);

            const channels: Array<any> = [];
            let messagesRead = 0;
            const totalMessageFiles = channelsIDs.length * 2; // channel.json + messages per channel
            let filesReadCount = 0;
            const reportMessageProgress = (label: string) => {
              const progressLabel = `${filesReadCount}/${totalMessageFiles} files`;
              if (isDebug) {
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                  `  ${chalk.yellow(`${label} (${progressLabel})`)}`
                );
              } else {
                setLoading(`Loading Messages|||${progressLabel}`);
              }
            };

            if (isDebug) {
              setLoading("Loading Messages|||Scanning Messages");
              await delay(600);
            } else await delay(100);

            setPercent(32);

            if (isDebug)
              console.log(
                chalk.bold.blue(`[DEBUG] `) +
                chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                `  ${chalk.yellow(`Started message scan`)}`
              );

            // Discord Updated their message system in March of 2024
            // They Replaced .CSV files with normal .JSON files

            let extension = "csv";

            const firstChannelID = channelsIDs[0];
            const firstChannelMessagesPath = `Messages/${isOldPackage ? "" : "c"
              }${firstChannelID}/messages.json`;

            const firstChannelMessages = await Utils.readFile(
              firstChannelMessagesPath,
              files, { debug: isDebug }
            );

            if (firstChannelMessages) {
              extension = "json";
            }

            if (isDebug) {
              console.log(
                chalk.bold.blue(`[DEBUG] `) +
                chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                `  ${chalk.yellow(`Picked file extension: ${extension}`)}`
              );
            }

            reportMessageProgress("Starting channel reads");

            for (const channelID of channelsIDs) {
              const channelDataPath = `Messages/${isOldPackage ? "" : "c"}${channelID}/channel.json`;
              const channelMessagesPath = `Messages/${isOldPackage ? "" : "c"}${channelID}/messages.${extension}`;

              try {
                const [rawData, rawMessages] = await Promise.all([
                  Utils.readFile(channelDataPath, files, { debug: isDebug }),
                  Utils.readFile(channelMessagesPath, files, { debug: isDebug }),
                ]);

                filesReadCount += 2;
                reportMessageProgress(`Read ${channelID}`);
                if (!rawData || !rawMessages) {
                  continue;
                }
                messagesRead++;

                const data_ = JSON.parse(rawData);
                const messages =
                  extension === "csv"
                    ? Utils.parseCSV(rawMessages)
                    : Utils.parseJSON(rawMessages, { entryName: channelMessagesPath });

                if (data_ && data_.id && userMessages?.[data_.id]) {
                  const name = userMessages[data_.id].replace("#0", "");
                  const isDM = data_.recipients && data_.recipients.length === 2;
                  const dmUserID = isDM
                    ? data_.recipients.find((userID: any): boolean => userID !== userId)
                    : undefined;

                  channels.push({
                    data_,
                    messages,
                    name,
                    isDM,
                    dmUserID,
                  });
                } else {
                  if (isDebug) {
                    console.log(
                      chalk.bold.blue(`[DEBUG] `) +
                      chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                      `  ${chalk.yellow(`Error: Unknown Instance Found`)}`
                    );
                    console.log(data_, userMessages?.[data_?.id]);
                  }

                  const name = "Unknown";
                  const isDM = false;
                  const dmUserID = "unknown";

                  channels.push({
                    data_,
                    messages,
                    name,
                    isDM,
                    dmUserID,
                  });
                }
              } catch (err) {
                filesReadCount += 2;
                reportMessageProgress(`Error reading ${channelID}`);
                if (isDebug) console.error(err);
                continue;
              }
            }

            reportMessageProgress("Finished channel reads");

            if (isDebug) {
              setLoading("Loading Messages|||Finished Message Scan");
              await delay(600);
            } else await delay(100);

            setPercent(34);
            if (messagesRead === 0)
              throw new Error("invalid_package_missing_messages");

            if (isDebug)
              console.log(
                chalk.bold.blue(`[DEBUG] `) +
                chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                `  ${chalk.yellow(`Loaded ${messagesRead} message files`)}`
              );

            setPercent(35);
            if (isDebug) {
              await delay(700);
              console.log(
                chalk.bold.blue(`[DEBUG] `) +
                chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                `  ${chalk.yellow(
                  `Preparing to load Channels (Channels, DMs, Groups)`
                )}`
              );
            } else await delay(100);

            // Optimization: Process channels once
            const analyzeChannel = (channel: any) => {
              const words = channel.messages
                .map((message: any) => message.words)
                .flat()
                .filter((w: any) => {
                  const mentionRegex = /^<@!?(\d+)>$/;
                  const mention_ = mentionRegex.test(w)
                    ? w.match(mentionRegex)[1]
                    : null;
                  return !mention_;
                });

              let author = "Unknown";
              if (channel.data_ && channel.data_.guild) {
                author = `channel: ${channel.name} (guild: ${channel.data_.guild.name})`;
              } else if (channel.isDM && channel.name.includes("Direct Message with")) {
                author = `user: ${channel.name.split("Direct Message with")[1].trim()} (id: ${channel.dmUserID})`;
              }

              const oldestMessages = channel.messages
                .map((message: any) => {
                  const msg = {
                    sentence: message.words.join(" "),
                    timestamp: message.timestamp,
                  };
                  if (author !== "Unknown") (msg as any).author = author;
                  return msg;
                })
                .flat()
                .sort((a: any, b: any): any => {
                  const date1: any = new Date(a.timestamp);
                  const date2: any = new Date(b.timestamp);
                  return date1 - date2;
                })
                .slice(0, 100);

              const topEmojisANDcustom = channel.messages
                .map((message: any) => {
                  const emojis = Utils.getEmojiCount(message.words);
                  const customEmojis = Utils.getCustomEmojiCount(message.words);

                  return {
                    emojis: emojis && Object.keys(emojis).length ? emojis : null,
                    customEmojis: customEmojis && customEmojis.length ? customEmojis : null,
                  };
                })
                .flat();

              const topEmojis_ = topEmojisANDcustom
                .flat()
                .filter((w: any) => w.emojis)
                .map((w: any) => w.emojis)
                .flat();

              const topEmojisMap: any = {};
              topEmojis_.forEach((key: any) => {
                if (topEmojisMap[key.emoji]) {
                  topEmojisMap[key.emoji]++;
                } else {
                  topEmojisMap[key.emoji] = 1;
                }
              });
              const topEmojis = Object.keys(topEmojisMap).map((emoji) => ({
                emoji,
                count: topEmojisMap[emoji],
              }));

              const topCustomEmojis_ = topEmojisANDcustom
                .flat()
                .filter((w: any) => w.customEmojis)
                .map((w: any) => w.customEmojis)
                .flat();

              const topCustomEmojisMap: any = {};
              topCustomEmojis_.forEach((key: any) => {
                if (topCustomEmojisMap[key.emoji]) {
                  topCustomEmojisMap[key.emoji]++;
                } else {
                  topCustomEmojisMap[key.emoji] = 1;
                }
              });
              const topCustomEmojis = Object.keys(topCustomEmojisMap).map((emoji) => ({
                emoji,
                count: topCustomEmojisMap[emoji],
              }));

              const favoriteWords = Utils.getFavoriteWords(words).slice(0, 1000);
              const curseWords = Utils.getCursedWords(
                words.filter((w: any) => w.length < 10 && !/[^\w\s]/g.test(w))
              );
              const topCursed = curseWords.slice(0, 1000);
              const links = Utils.getTopLinks(words);
              const topLinks = links.slice(0, 1000);
              const discordLink = Utils.getDiscordLinks(words).slice(0, 1000);
              const topDiscordLinks = discordLink;

              let characterCount = 0;
              if (options.messages.characterCount) {
                channel.messages.forEach((msg: any) => {
                  characterCount += msg.length || 0;
                });
              }

              let attachments: any[] = [];
              if (options.messages.attachmentCount) {
                attachments = channel.messages.map((message: any) => {
                  const regex = /(https?:\/\/.*\.(?:png|jpg|jpeg|gif|mp4|pdf|zip|wmv|mp3|nitf|doc|docx))/gi;
                  const tenorGIFregex = /https?:\/\/(c\.tenor\.com\/([^ /\n]+)\/([^ /\n]+)\.gif|tenor\.com\/view\/(?:.*-)?([^ /\n]+))/gi;

                  const atts = message.words.filter((word: any) => {
                    if (tenorGIFregex.test(word)) return true;
                    return regex.test(word);
                  });

                  return atts.map((attachment: any) => {
                    const mtch = regex.test(attachment)
                      ? attachment.match(regex)[0]
                      : tenorGIFregex.test(attachment)
                        ? attachment.match(tenorGIFregex)[0]
                        : attachment;

                    if (mtch && mtch.length > 25)
                      return mtch.replace(/[`"|'{}[\]]/g, "");
                    return mtch;
                  }).filter((s: any) => s && s.length > 0);
                }).flat();
              }

              const mentionCount = {
                channel: 0,
                user: 0,
                role: 0,
                here: 0,
                everyone: 0
              };
              if (options.messages.mentionCount) {
                const discordChannelMentionRegex = /<#[0-9]*>/gi;
                const discordUserMentionRegex = /<@[0-9]*>/gi;
                const discordRoleMentionRegex = /<@&[0-9]*>/gi;

                channel.messages.forEach((message: any) => {
                  message.words.forEach((word: any) => {
                    if (discordChannelMentionRegex.test(word)) mentionCount.channel++;
                    if (discordUserMentionRegex.test(word)) mentionCount.user++;
                    if (discordRoleMentionRegex.test(word)) mentionCount.role++;
                    if (/@here/g.test(word)) mentionCount.here++;
                    if (/@everyone/g.test(word)) mentionCount.everyone++;
                  });
                });
              }

              return {
                name: channel.name,
                messageCount: channel.messages.length,
                guildName: channel.data_?.guild?.name,
                favoriteWords: options.other.favoriteWords ? favoriteWords : null,
                topCursed: options.other.showCurseWords ? topCursed : null,
                topLinks: options.other.showLinks ? topLinks : null,
                topDiscordLinks: options.other.showDiscordLinks ? topDiscordLinks : null,
                oldestMessages: options.other.oldestMessages ? oldestMessages : null,
                topEmojis: options.other.topEmojis
                  ? topEmojis.sort((a: any, b: any) => b.count - a.count).slice(0, 1000)
                  : null,
                topCustomEmojis: options.other.topCustomEmojis
                  ? topCustomEmojis.sort((a: any, b: any) => b.count - a.count).slice(0, 1000)
                  : null,

                // Specific fields
                channel_id: channel.data_?.id,
                user_id: channel.dmUserID,
                user_tag: channel.isDM && channel.name.includes("Direct Message with") ? channel.name.split("Direct Message with")[1].trim() : null,
                avatar_hash: channel.isDM
                  ? avatarHashesByUserId.get(channel.dmUserID) || null
                  : null,
                recipients: channel.data_?.recipients?.length,

                // Helper flags
                isDM: channel.isDM,
                isGroupDM: !channel.data_?.guild && !channel.isDM && channel.data_?.recipients?.length > 1 && !channel.dmUserID,
                hasGuild: !!(channel.data_ && channel.data_.guild),

                // New fields
                characterCount,
                attachments,
                mentionCount
              };
            };

            if (isDebug) {
              console.log(
                chalk.bold.blue(`[DEBUG] `) +
                chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                `  ${chalk.yellow(`Analyzing channels...`)}`
              );
              setLoading("Loading Messages|||Analyzing Channels");
            }

            // Process all channels once
            const analyzedChannels = channels.map(analyzeChannel);

            if (options.messages.topChannels) {
              setPercent(38);
              if (isDebug) {
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                  `  ${chalk.yellow(`Calculating top channels`)}`
                );
                setLoading("Loading Messages|||Calculating top Channels");
              } else await delay(100);

              data.messages.topChannels = analyzedChannels
                .filter((c) => c.hasGuild)
                .sort((a, b) => b.messageCount - a.messageCount);

              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                  `  ${chalk.yellow(
                    `Loaded ${data?.messages?.topChannels?.length} channels`
                  )}`
                );
            }

            if (options.messages.topDMs) {
              setPercent(42);
              if (isDebug) {
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                  `  ${chalk.yellow(`Loading top DMs`)}`
                );
                setLoading("Loading Messages|||Calculating top DMs");
              } else await delay(100);

              data.messages.topDMs = analyzedChannels
                .filter((c) => c.isDM && c.name.includes("Direct Message with"))
                .sort((a, b) => b.messageCount - a.messageCount);

              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                  `  ${chalk.yellow(`Loaded ${data?.messages?.topDMs?.length} DMs`)}`
                );
            }

            if (options.messages.topGuilds) {
              setPercent(48);
              if (isDebug) {
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                  `  ${chalk.yellow(`Loading top Guilds`)}`
                );
                setLoading("Loading Messages|||Calculating top Guilds");
              } else await delay(100);

              const guildsMap = new Map();

              for (const channel of analyzedChannels) {
                if (channel.hasGuild && channel.guildName) {
                  if (!guildsMap.has(channel.guildName)) {
                    guildsMap.set(channel.guildName, {
                      guildName: channel.guildName,
                      name: [],
                      messageCount: 0,
                      favoriteWordsMap: new Map(),
                      topEmojisMap: new Map(),
                      topCustomEmojisMap: new Map(),
                      topCursedMap: new Map(),
                      topLinksMap: new Map(),
                      topDiscordLinksMap: new Map(),
                      oldestMessages: []
                    });
                  }

                  const guild = guildsMap.get(channel.guildName);
                  guild.name.push(channel.name);
                  guild.messageCount += channel.messageCount;

                  const aggregateToMap = (sourceArray: any[], targetMap: Map<any, any>, keyName: string) => {
                    if (!sourceArray) return;
                    for (const item of sourceArray) {
                      const key = item[keyName];
                      const count = item.count;
                      targetMap.set(key, (targetMap.get(key) || 0) + count);
                    }
                  };

                  const aggregations = [
                    { channelProp: 'favoriteWords', guildMapProp: 'favoriteWordsMap', key: 'word' },
                    { channelProp: 'topEmojis', guildMapProp: 'topEmojisMap', key: 'emoji' },
                    { channelProp: 'topCustomEmojis', guildMapProp: 'topCustomEmojisMap', key: 'emoji' },
                    { channelProp: 'topCursed', guildMapProp: 'topCursedMap', key: 'word' },
                    { channelProp: 'topLinks', guildMapProp: 'topLinksMap', key: 'word' },
                    { channelProp: 'topDiscordLinks', guildMapProp: 'topDiscordLinksMap', key: 'word' },
                  ];

                  for (const agg of aggregations) {
                    aggregateToMap((channel as any)[agg.channelProp], (guild as any)[agg.guildMapProp], agg.key);
                  }

                  if (channel.oldestMessages) {
                    guild.oldestMessages.push(...channel.oldestMessages);
                  }
                }
              }

              data.messages.topGuilds = Array.from(guildsMap.values()).map((guild: any) => {
                const sortAndSlice = (map: Map<any, any>, keyName: string) => {
                  return Array.from(map.entries())
                    .map(([key, count]) => ({ [keyName]: key, count: count as number }))
                    .sort((a, b) => b.count - a.count)
                    .slice(0, 100);
                };

                return {
                  ...guild,
                  favoriteWords: sortAndSlice(guild.favoriteWordsMap, 'word'),
                  topEmojis: sortAndSlice(guild.topEmojisMap, 'emoji'),
                  topCustomEmojis: sortAndSlice(guild.topCustomEmojisMap, 'emoji'),
                  topCursed: sortAndSlice(guild.topCursedMap, 'word'),
                  topLinks: sortAndSlice(guild.topLinksMap, 'word'),
                  topDiscordLinks: sortAndSlice(guild.topDiscordLinksMap, 'word'),
                  oldestMessages: guild.oldestMessages
                    .sort((a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
                    .slice(0, 100)
                };
              }).sort((a: any, b: any) => b.messageCount - a.messageCount);

              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                  `  ${chalk.yellow(`Loaded ${data?.messages?.topGuilds?.length} Guilds`)}`
                );
            }

            if (options.messages.topGroupDMs) {
              setPercent(50);
              if (isDebug) {
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                  `  ${chalk.yellow(`Loading top Group DMs`)}`
                );
                setLoading("Loading Messages|||Calculating top Group DMs");
              } else await delay(100);

              data.messages.topGroupDMs = analyzedChannels
                .filter((c) => c.isGroupDM)
                .sort((a, b) => b.messageCount - a.messageCount);

              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                  `  ${chalk.yellow(`Loaded ${data?.messages?.topGroupDMs?.length} Group DMs`)}`
                );
            }


            if (options.messages.characterCount) {
              setPercent(52);
              if (isDebug) {
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                  `  ${chalk.yellow(`Calculating character count & message count`)}`
                );
                setLoading("Loading Messages|||Getting your character Count");
                await delay(700);
              } else await delay(100);

              let charCount = 0;
              let msgCount = 0;
              for (const channel of analyzedChannels) {
                msgCount += channel.messageCount;
                charCount += channel.characterCount;
              }

              data.messages.characterCount = charCount;
              data.messages.messageCount = msgCount;
            }

            if (options.messages.oldestMessages) {
              setPercent(56);
              if (isDebug) {
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(
                    `Calculating your old messages on discord`
                  )}`
                );
                setLoading("Loading Messages|||Getting your oldest messages");
                await delay(700);
              } else await delay(100);

              const oldestInTotal = analyzedChannels
                .filter((c) => c.oldestMessages)
                .map((c) => c.oldestMessages)
                .flat()
                .sort((a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

              data.messages.oldestMessages = oldestInTotal.slice(0, 1000);
              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(
                    `Loaded ${data?.messages?.oldestMessages?.length} oldest messages`
                  )}`
                );
            }

            if (options.messages.attachmentCount) {
              if (isDebug) {
                setLoading("Loading Messages|||Getting your attachment Count");
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(`Loading your attachment Count`)}`
                );
              } else await delay(100);

              setPercent(58);
              const oldestInChannel = analyzedChannels
                .filter((c) => c.attachments)
                .map((c) => c.attachments)
                .flat();

              data.messages.attachmentCount = oldestInChannel;
              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(
                    `Loaded ${data?.messages?.attachmentCount?.length} attachments`
                  )}`
                );
            }

            if (options.messages.mentionCount) {
              if (isDebug) {
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(`Loading your mention Count`)}`
                );
                setLoading("Loading Messages|||Getting your mention Count");
              } else await delay(100);

              setPercent(62);
              const top: any = {
                channel: 0,
                user: 0,
                role: 0,
                here: 0,
                everyone: 0
              };
              for (const channel of analyzedChannels) {
                if (channel.mentionCount) {
                  top.channel += channel.mentionCount.channel;
                  top.user += channel.mentionCount.user;
                  top.role += channel.mentionCount.role;
                  top.here += channel.mentionCount.here;
                  top.everyone += channel.mentionCount.everyone;
                }
              }

              data.messages.mentionCount = top;
              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(`Loaded mentions`)}`
                );
            }

            if (options.messages.topEmojis) {
              if (isDebug) await delay(700);
              setPercent(68);
              if (isDebug) {
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(`Calculating your top emojis`)}`
                );
                setLoading("Loading Messages|||Getting your top emojis");
              } else await delay(100);

              const oldestInChannel = channels
                .map((channel) => {
                  const words = channel.messages
                    .map((message: any) => {
                      const emojis = Utils.getEmojiCount(message.words);
                      const customEmojis = Utils.getCustomEmojiCount(
                        message.words
                      );

                      return {
                        emojis:
                          emojis && Object.keys(emojis).length ? emojis : null,
                        customEmojis:
                          customEmojis && customEmojis.length
                            ? customEmojis
                            : null,
                      };
                    })
                    .flat();

                  return words;
                })
                .flat();

              const mUsedEmojis = oldestInChannel
                .filter((w: any) => w.emojis)
                .map((w: any) => w.emojis)
                .flat();

              const finalEmojiCount: Array<any> = [];
              mUsedEmojis.forEach((key: any) => {
                if (!finalEmojiCount.find((x) => x.emoji === key.emoji)) {
                  finalEmojiCount.push({
                    emoji: key.emoji,
                    count: 1,
                  });
                } else {
                  const index = finalEmojiCount.findIndex(
                    (x) => x.emoji === key.emoji
                  );
                  finalEmojiCount[index].count += 1;
                }
              });

              data.messages.topEmojis = finalEmojiCount.sort(
                (a, b) => b.count - a.count
              );

              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(
                    `Loaded ${data?.messages?.topEmojis?.length} top emojis`
                  )}`
                );
            }

            if (options.messages.topCustomEmojis) {
              if (isDebug) await delay(700);
              setPercent(70);
              if (isDebug) {
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(`Calculating your top custom emojis`)}`
                );
                setLoading("Loading Messages|||Getting your top custom emojis");
              } else await delay(100);

              const oldestInChannel = channels
                .map((channel) => {
                  const words = channel.messages
                    .map((message: any) => {
                      const emojis = Utils.getEmojiCount(message.words);
                      const customEmojis = Utils.getCustomEmojiCount(
                        message.words
                      );

                      return {
                        emojis:
                          emojis && Object.keys(emojis).length ? emojis : null,
                        customEmojis:
                          customEmojis && customEmojis.length
                            ? customEmojis
                            : null,
                      };
                    })
                    .flat();

                  return words;
                })
                .flat();

              const mUsedCustom = oldestInChannel
                .filter((w: any) => w.customEmojis)
                .map((w: any) => w.customEmojis)
                .flat();

              const finalCustomCount: Array<any> = [];
              mUsedCustom.forEach((key: any) => {
                if (!finalCustomCount.find((x) => x.emoji === key.emoji)) {
                  finalCustomCount.push({
                    emoji: key.emoji,
                    count: 1,
                  });
                } else {
                  const index = finalCustomCount.findIndex(
                    (x) => x.emoji === key.emoji
                  );
                  finalCustomCount[index].count += 1;
                }
              });

              data.messages.topCustomEmojis = finalCustomCount.sort(
                (a, b) => b.count - a.count
              );

              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(
                    `Loaded ${data?.messages?.topCustomEmojis?.length} top custom emojis`
                  )}`
                );
            }

            if (options.messages.hoursValues) {
              setPercent(72);
              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(`Calculating your top hours on Discord`)}`
                );
              if (isDebug)
                setLoading(
                  "Loading Messages|||Calculating your top hours on Discord"
                );

              /**
               * @Info Removed moment support for IOS devices because its way too slow.
               * @author @peterhanania
               */

              const messagesByHour = Array.from({ length: 24 }, () => 0);
              const messagesByDay = Array.from({ length: 7 }, () => 0);
              const messagesByMonth = Array.from({ length: 12 }, () => 0);
              const messagesByYear: any = {};

              channels.forEach((channel) => {
                channel.messages.forEach((message: { timestamp: number }) => {
                  if (!message.timestamp) return;

                  const date = new Date(message.timestamp);
                  messagesByHour[date.getHours()]++;
                  messagesByDay[date.getDay()]++;
                  messagesByMonth[date.getMonth()]++;

                  const year = date.getFullYear();
                  if (!messagesByYear[year]) messagesByYear[year] = 0;
                  messagesByYear[year]++;
                });
              });

              data.messages.hoursValues = {
                hourly: messagesByHour,
                daily: messagesByDay,
                monthly: messagesByMonth,
                yearly: Object.values(messagesByYear),
              };

              if (isDebug) {
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(`Calculated your top hours on Discord`)}`
                );
              }
            }

            setPercent(73);

            if (isDebug)
              console.log(
                chalk.bold.blue(`[DEBUG] `) +
                chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                `  ${chalk.yellow(`Loading "other" data `)}`
              );

            const words = channels
              .map((channel) => channel.messages)
              .flat()
              .map((message: any) => message.words)
              .flat()
              .filter((w: any) => {
                const mentionRegex = /^<@!?(\d+)>$/;
                const mention_ = mentionRegex.test(w)
                  ? w.match(mentionRegex)[1]
                  : null;

                return !mention_;
              });

            if (options.other.favoriteWords) {
              if (isDebug) {
                setLoading("Loading Messages|||Calculating your favorite words");
                await delay(600);
              } else await delay(100);
              setPercent(74);

              data.messages.favoriteWords = Utils.getFavoriteWords(words).slice(
                0,
                1000
              );
              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(
                    `Loaded ${data?.messages?.favoriteWords?.length} favorite words`
                  )}`
                );
            }

            if (options.other.showCurseWords) {
              if (isDebug) {
                setLoading("Loading Messages|||Calculating your curse words");
                await delay(700);
              } else await delay(100);
              setPercent(76);

              const curseWords = Utils.getCursedWords(
                words.filter((w: any) => w.length < 10 && !/[^\w\s]/g.test(w))
              );
              data.messages.topCursed = curseWords.slice(0, 1000);
              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(
                    `Loaded ${data?.messages?.topCursed?.length} curse words`
                  )}`
                );
            }

            if (options.other.showLinks) {
              setPercent(77);
              if (isDebug) {
                setLoading("Loading Messages|||Calculating your general links");
                await delay(600);
              } else await delay(100);

              const links = Utils.getTopLinks(words);
              data.messages.topLinks = links.slice(0, 1000);
              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(
                    `Loaded ${data?.messages?.topLinks?.length} general links`
                  )}`
                );
            }

            if (options.other.showDiscordLinks) {
              setPercent(79);
              if (isDebug) {
                setLoading("Loading Messages|||Calculating your Discord links");
                await delay(700);
              } else await delay(100);

              const discordLink = Utils.getDiscordLinks(words).slice(0, 1000);
              data.messages.topDiscordLinks = discordLink;
              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(
                    `Loaded ${data?.messages?.topDiscordLinks?.length} Discord links`
                  )}`
                );
            }
            if (options.other.topEmojis) {
              setPercent(80);
              if (isDebug) {
                setLoading("Loading Messages|||Calculating your top emojis");
                await delay(100);
              }

              const globalTopEmojisMap: any = {};
              analyzedChannels.forEach((channel) => {
                if (channel.topEmojis) {
                  channel.topEmojis.forEach((e: any) => {
                    if (globalTopEmojisMap[e.emoji]) {
                      globalTopEmojisMap[e.emoji] += e.count;
                    } else {
                      globalTopEmojisMap[e.emoji] = e.count;
                    }
                  });
                }
              });

              data.messages.topEmojis = Object.keys(globalTopEmojisMap)
                .map((emoji) => ({ emoji, count: globalTopEmojisMap[emoji] }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 1000);

              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                  `  ${chalk.yellow(
                    `Loaded ${data?.messages?.topEmojis?.length} emojis`
                  )}`
                );
            }

            if (options.other.topCustomEmojis) {
              setPercent(81);
              if (isDebug) {
                setLoading("Loading Messages|||Calculating your top custom emojis");
                await delay(100);
              }

              const globalTopCustomEmojisMap: any = {};
              analyzedChannels.forEach((channel) => {
                if (channel.topCustomEmojis) {
                  channel.topCustomEmojis.forEach((e: any) => {
                    if (globalTopCustomEmojisMap[e.emoji]) {
                      globalTopCustomEmojisMap[e.emoji] += e.count;
                    } else {
                      globalTopCustomEmojisMap[e.emoji] = e.count;
                    }
                  });
                }
              });

              data.messages.topCustomEmojis = Object.keys(globalTopCustomEmojisMap)
                .map((emoji) => ({ emoji, count: globalTopCustomEmojisMap[emoji] }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 1000);

              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
                  `  ${chalk.yellow(
                    `Loaded ${data?.messages?.topCustomEmojis?.length} custom emojis`
                  )}`
                );
            }
          }

          setDataExtracted({ ...data });

          if (options.guilds && archivePaths.has("Servers/index.json")) {
            setPercent(82);
            if (isDebug)
              console.log(
                chalk.bold.blue(`[DEBUG] `) +
                chalk.bold.cyan(
                  `[${moment(Date.now()).format("h:mm:ss a")}]`
                ) +
                `  ${chalk.yellow(
                  `Loading your guilds and their respective data`
                )}`
              );
            if (isDebug) {
              console.log(
                chalk.bold.blue(`[DEBUG] `) +
                chalk.bold.cyan(
                  `[${moment(Date.now()).format("h:mm:ss a")}]`
                ) +
                `  ${chalk.yellow(`Scanning [Servers/index.json]`)}`
              );
              setLoading("Loading Guilds|||");
              await delay(2000);
            } else await delay(100);

            const guilds = JSON.parse(
              await Utils.readFile("Servers/index.json", files)
            );
            data.guilds = guilds;
            if (isDebug) {
              setLoading("Loading Guilds|||Loaded Guilds");
              await delay(700);
            } else await delay(100);

            setPercent(84);

            if (isDebug)
              console.log(
                chalk.bold.blue(`[DEBUG] `) +
                chalk.bold.cyan(
                  `[${moment(Date.now()).format("h:mm:ss a")}]`
                ) +
                `  ${chalk.yellow(
                  `Loaded ${Object.keys(data?.guilds)?.length} guilds`
                )}`
              );
          }
          setDataExtracted({ ...data });

          if (options.bots) {
            setPercent(86);
            if (isDebug)
              console.log(
                chalk.bold.blue(`[DEBUG] `) +
                chalk.bold.cyan(
                  `[${moment(Date.now()).format("h:mm:ss a")}]`
                ) +
                `  ${chalk.yellow(`Loading your Discord bots`)}`
              );

            if (isDebug) await delay(2000);
            setLoading("Loading User Bots|||");

            if (isDebug) {
              setLoading("Loading User Bots|||Scanning Bots");
              await delay(600);
            } else {
              setLoading("Loading Your Bots");
              await delay(1000);
            }

            const bots = files.filter(
              (file: any) =>
                file.name.startsWith("Account/applications/") &&
                file.name.endsWith(".json")
            );

            if (bots.length) {
              if (isDebug) {
                setLoading("Loading User Bots|||Bots Found");
                await delay(1000);
              } else await delay(100);

              if (isDebug) await delay(700);
              const botsArr: Array<any> = [];
              for (let i = 0; i < bots.length; i++) {
                const bot = JSON.parse(
                  await Utils.readFile(bots[i].name, files)
                );
                if (bot.bot) {
                  botsArr.push({
                    name: bot.bot.username + "#" + bot.bot.discriminator,
                    id: bot.bot.id,
                    avatar:
                      "https://cdn.discordapp.com/avatars/" +
                      bot.bot.id +
                      "/" +
                      bot.bot.avatar +
                      ".png",
                    verified: bot.bot.public_flags === 65536 ? true : false,
                  });
                }
              }
              if (isDebug) {
                setLoading("Loading User Bots|||Loaded Bots");
                await delay(700);
              } else await delay(100);

              data.bots = botsArr;
              if (isDebug)
                console.log(
                  chalk.bold.blue(`[DEBUG] `) +
                  chalk.bold.cyan(
                    `[${moment(Date.now()).format("h:mm:ss a")}]`
                  ) +
                  `  ${chalk.yellow(`Loaded ${botsArr.length} bots`)}`
                );
            } else {
              if (isDebug) {
                setLoading("Loading User Bots|||Bots not Found");
                await delay(700);
              }
            }
          }
          setDataExtracted({ ...data });

          if (isDebug)
            console.log(
              chalk.bold.blue(`[DEBUG] `) +
              chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
              `  ${chalk.yellow(`Calculating your badges`)}`
            );

          if (!isDebug) setLoading("Loading Your Flags");
          await delay(1000);
          setPercent(88);

          if (userInformationData.flags && options.user.badges) {
            data.user.flags = userInformationData.flags;
            let badges;

            if (Array.isArray(userInformationData.flags)) {
              badges = BitField.getBadgesFromNames(userInformationData.flags);
            } else {
              badges = BitField.calculate(userInformationData.flags);
            }

            if (data.user.premium_until) {
              badges.push("NITRO_UNTIL");
            } else if (
              !data.user.premium_until &&
              userInformationData.premium_until
            ) {
              badges.push("NITRO");
            }

            if (
              data?.bots?.filter((bot: any) => bot.verified)?.length > 0 &&
              !badges.includes("VERIFIED_BOT_DEVELOPER")
            ) {
              badges.push("VERIFIED_BOT_DEVELOPER");
            }

            data.user.badges = badges;
          }
          setDataExtracted({ ...data });

          setPercent(90);
          if (options.statistics.length) {
            setPercent(100);
            if (isDebug) await delay(1000);
            setLoading("Loading Analytics|||Initializing Files");
            if (isDebug)
              console.log(
                chalk.bold.blue(`[DEBUG] `) +
                chalk.bold.cyan(
                  `[${moment(Date.now()).format("h:mm:ss a")}]`
                ) +
                `  ${chalk.yellow(`Calculating your analytics`)}`
              );
            if (isDebug) await delay(2000);
            const statistics: any = await Utils.readAnalyticsFile(
              files.find((file: any) =>
                /Activity\/analytics\/events-[0-9]{4}-[0-9]{5}-of-[0-9]{5}\.json/.test(
                  file.name
                )
              ),
              loading,
              setLoading,
              options.statistics
            );

            data.statistics = statistics?.all;
            if (data?.statistics?.appOpened) {
              data.statistics.averageOpenCount = Utils.getAVGCount(
                data.statistics.appOpened,
                userId
              );
            }

            if (data?.statistics?.sendMessage) {
              data.statistics.averageMessages = Utils.getAVGCount(
                data.statistics.sendMessage,
                userId
              );
            }
          }
          setDataExtracted({ ...data });

          if (isDebug)
            console.log(
              chalk.bold.blue(`[DEBUG] `) +
              chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
              `  ${chalk.yellow(
                `Loaded all data in ${Date.now() - startTime}ms `
              )}`
            );

          if (isDebug)
            console.log(
              chalk.bold.blue(`[DEBUG] `) +
              chalk.bold.cyan(`[${moment(Date.now()).format("h:mm:ss a")}]`) +
              `  ${chalk.yellow(`Preparing to render data`)}`
            );

          if (isDebug && Date.now() - startTime > 60000) {
            data.disabledDebugMode = true;
          }

          return data;
        }

        extractData(files, selectedFeatures)
          .then(async (data) => {
            setLoading(null);
            setError(null);
            data.fakeInfo = false;

            setLoading("Rendering Data|||✨ Spicing up things for you ✨");
            if (data.disabledDebugMode) {
              toast(
                <div
                  style={{
                    width: "450px",
                  }}
                >
                  <span className="font-bold text-lg text-black dark:text-white">
                    Slow device detected
                  </span>
                  <br />
                  <span className="text-black dark:text-white">
                    Heya user, your package took more than 1 minute to load.
                    Therefore you might be experiencing a slow loading of the
                    file using debug mode. Therefore, I have disabled debug mode
                    for you to speed up the loading of your package! To
                    re-enable it, go on the home page, select settings and then
                    check the enable debug mode checkbox.
                  </span>
                </div>
              );

              localStorage.setItem("debug", "false");
              await delay(2000);
            } else {
              toast(
                <div
                  style={{
                    width: "300px",
                  }}
                >
                  <span className="font-bold text-lg text-black dark:text-white">
                    ✨ Data extracted Successfully ✨
                  </span>
                  <br />
                  <span className="text-black dark:text-white">
                    Your data is currently being rendered, you may experience a
                    some lag. If you encounter issues please join our Discord
                    server and let us know.
                  </span>
                </div>
              );
              await delay(1000);
            }

            setDataExtracted(data);
            setLoading(null);
          })
          .catch((err) => {
            if (isDebug) console.log(err);
            setLoading(null);
            if (err.message === "invalid_package_missing_messages") {
              setError("The archive lists messages, but no message data could be read.");
            } else {
              setError("Your package seems corrupted. Click or drop your package file here to retry.");
            }
          });
      }

      startUpload(fileUploaded);
    } else {
      if (fileUploaded.type === "application/json" || (!fileUploaded.type && extension === "json")) {
        setPercent(100);
        setLoading("Loading JSON|||✨ Rendering Data ✨");

        var readFile_ = new FileReader();
        readFile_.onload = function (e: any) {
          var content = e.target.result;
          var data = JSON.parse(content);

          if (data) {
            if (data.dataFile) {
              setLoading(null);
              setError(null);
              setDataExtracted(data);
            } else {
              setLoading(null);
              setError("The JSON file you have uploaded is not valid");
            }
          } else {
            setLoading(null);
            setError("The JSON file you have uploaded is corrupted");
          }
        };
        readFile_.readAsText(fileUploaded);
      } else setError("Only ZIP and JSON files are supported");
    }
  };



  return dataExtracted ? (
    <Suspense
      fallback={
        <SnackbarProvider>
          <Loading skeleton={true} />
        </SnackbarProvider>
      }
    >
      <SnackbarProvider>
        <DynamicComponent data={dataExtracted} demo={false} loading={loading} percent={percent} />
      </SnackbarProvider>
    </Suspense>
  ) : (
    <div className="home-page flex min-h-screen flex-col">
      <Header />
      <Alerts />
      <ToastContainer
        position="top-right"
        autoClose={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
      />
      <Transition
        show={showLargeModal}
        enter="transition-opacity delay-200 duration-200"
        enterFrom="opacity-0"
        enterTo="opacity-100"
        leave="transition-opacity duration-150"
        leaveFrom="opacity-100"
        leaveTo="opacity-0"
        as="div"
      >
        <Dialog
          onClose={() => {
            setSelectedFeatures(oldSelected ? oldSelected : defaultOptions);
            setShowLargeModal(false);
          }}
          className="fixed z-[999999] inset-0 overflow-y-auto"
        >
          <div className="flex items-center justify-center min-h-screen">
            <DialogBackdrop className="fixed inset-0  bg-black/30" />
            <div className="relative p-4 w-full max-w-7xl md:h-auto h-full">
              <div className="relative shadow-lg bg-[#36393f] ">
                <div className="flex justify-between items-center p-5 rounded-t bg-[#2b2d31]">
                  <h3
                    className="text-xl font-medium text-white uppercase"
                    style={{
                      fontFamily:
                        "Ginto,system-ui,-apple-system,BlinkMacSystemFont,Helvetica Neue,Helvetica,Arial,sans-serif",
                    }}
                  >
                    Customize Options
                    {oldSelected || saveToDevice ? (
                      <span
                        onClick={() => {
                          setOldSelected(null);
                          setShowLargeModal(false);
                          setSelectedFeatures(defaultOptions);
                          localStorage.removeItem("defaultOptions");

                          toast.success("Successfully set options to default", {
                            position: "top-right",
                            autoClose: 3000,
                            hideProgressBar: false,
                            closeOnClick: true,
                            pauseOnHover: true,
                            draggable: true,
                            progress: undefined,
                          });
                        }}
                        className="cursor-pointer text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-sm font-sans ml-2 font-bold"
                      >
                        Reset to default
                      </span>
                    ) : (
                      ""
                    )}
                  </h3>
                  <button
                    onClick={() => {
                      setSelectedFeatures(
                        oldSelected ? oldSelected : defaultOptions
                      );
                      setShowLargeModal(false);
                    }}
                    type="button"
                    className="text-gray-400 bg-transparent hover:bg-[#2f3136] hover:text-gray-200 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center "
                  >
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>

                <div className="overflow-y-auto h-[560px]">
                  <div className="space-y-6 md:p-5 sm:p-3 lg:p-6 p-1">
                    {[
                      [
                        "user",
                        "settings",
                        "connections",
                        "payments",
                        "messages",
                        "guilds",
                        "bots",
                        "other",
                      ].map((item, i) => {
                        return (
                          <div key={i}>
                            <details className="cursor-pointer">
                              <summary className="font-bold uppercase text-gray-200">
                                {item}

                                <svg
                                  className="control-icon control-icon-expand"
                                  xmlns="http://www.w3.org/2000/svg"
                                  height="24"
                                  width="24"
                                >
                                  <path d="m12 15.375-6-6 1.4-1.4 4.6 4.6 4.6-4.6 1.4 1.4Z" />
                                </svg>

                                <svg
                                  className="control-icon control-icon-close"
                                  xmlns="http://www.w3.org/2000/svg"
                                  height="24"
                                  width="24"
                                >
                                  <path d="M6.4 19 5 17.6l5.6-5.6L5 6.4 6.4 5l5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6Z" />
                                </svg>
                              </summary>

                              {typeof (Utils.classifyOBJ(Features) as any)[
                                item
                              ] === "string" ? (
                                <>
                                  {" "}
                                  <div
                                    className="flex items-center cursor-pointer"
                                    key={i}
                                  >
                                    <input
                                      defaultChecked={selectedFeatures[item]}
                                      onChange={(e) => {
                                        setSelectedFeatures({
                                          ...selectedFeatures,
                                          [item]: e.target.checked
                                            ? true
                                            : null,
                                        });
                                      }}
                                      id={(Utils.classifyOBJ(Features) as any)[
                                        item
                                      ]
                                        .split(" ")
                                        .join("")
                                        .toLowerCase()}
                                      type="checkbox"
                                      className="w-4 h-4 text-blue-600 bg-gray-100 rounded  border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                    />
                                    <label
                                      onClick={(e: any) => {
                                        e.preventDefault();
                                        e.target.previousElementSibling.click();
                                      }}
                                      htmlFor={(
                                        Utils.classifyOBJ(Features) as any
                                      )[item]
                                        .split(" ")
                                        .join("")
                                        .toLowerCase()}
                                      className="ml-4 text-sm font-medium text-gray-200"
                                    >
                                      {
                                        (Utils.classifyOBJ(Features) as any)[
                                        item
                                        ]
                                      }
                                    </label>
                                  </div>
                                </>
                              ) : (
                                <>
                                  {Object.values(
                                    (Utils.classifyOBJ(Features) as any)[item]
                                  ).map((item_: any, i: number): any => {
                                    return (
                                      <div
                                        className="flex items-center cursor-pointer pb-1"
                                        key={i}
                                      >
                                        <input
                                          checked={
                                            Object.values(
                                              selectedFeatures[item]
                                            )[i]
                                              ? true
                                              : false
                                          }
                                          onChange={(e) => {
                                            const key = Object.keys(
                                              (
                                                Utils.classifyOBJ(
                                                  Features
                                                ) as any
                                              )[item]
                                            ).find(
                                              (key) =>
                                                (
                                                  Utils.classifyOBJ(
                                                    Features
                                                  ) as any
                                                )[item][key] === item_
                                            );

                                            setSelectedFeatures({
                                              ...selectedFeatures,
                                              [item]: {
                                                ...selectedFeatures[item],
                                                [key as string]: e.target
                                                  .checked
                                                  ? true
                                                  : null,
                                              },
                                            });
                                          }}
                                          id={item_
                                            .split(" ")
                                            .join("")
                                            .toLowerCase()}
                                          type="checkbox"
                                          className="w-4 h-4 text-blue-600 bg-gray-100 rounded border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                        />
                                        <label
                                          htmlFor={item_
                                            .split(" ")
                                            .join("")
                                            .toLowerCase()}
                                          className="ml-4 text-sm font-medium text-gray-200"
                                        >
                                          {item_}
                                        </label>
                                      </div>
                                    );
                                  })}
                                </>
                              )}
                            </details>
                          </div>
                        );
                      }),
                    ]}
                    <div>
                      <details className="cursor-pointer">
                        <summary className="font-bold uppercase text-gray-200">
                          Statistics{" "}
                          <svg
                            className="control-icon control-icon-expand"
                            xmlns="http://www.w3.org/2000/svg"
                            height="24"
                            width="24"
                          >
                            <path d="m12 15.375-6-6 1.4-1.4 4.6 4.6 4.6-4.6 1.4 1.4Z" />
                          </svg>
                          <svg
                            className="control-icon control-icon-close"
                            xmlns="http://www.w3.org/2000/svg"
                            height="24"
                            width="24"
                          >
                            <path d="M6.4 19 5 17.6l5.6-5.6L5 6.4 6.4 5l5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6Z" />
                          </svg>
                        </summary>
                        <div className="flex flex-wrap gap-4 mt-2 mb-4 text-sm text-gray-400 font-bold">
                          {selectedFeatures?.statistics?.length ===
                            Object.keys(EventsJSON.events).length ? (
                            <span
                              onClick={() => {
                                setSelectedFeatures({
                                  ...selectedFeatures,
                                  statistics: [],
                                });
                              }}
                              className="cursor-pointer hover:text-gray-200"
                            >
                              unselect all
                            </span>
                          ) : (
                            <span
                              onClick={() => {
                                setSelectedFeatures({
                                  ...selectedFeatures,
                                  statistics: Object.keys(EventsJSON.events),
                                });
                              }}
                              className="cursor-pointer hover:text-gray-200"
                            >
                              select all
                            </span>
                          )}
                          {selectedFeatures?.statistics !==
                            EventsJSON.defaultEvents ? (
                            <span
                              onClick={() => {
                                setSelectedFeatures({
                                  ...selectedFeatures,
                                  statistics: EventsJSON.defaultEvents,
                                });
                              }}
                              className="cursor-pointer hover:text-gray-200"
                            >
                              important events
                            </span>
                          ) : null}
                        </div>
                        {Object.values(EventsJSON.events).map((item, i) => {
                          return (
                            <div
                              className="flex items-center cursor-pointer pb-1"
                              key={i}
                            >
                              <input
                                checked={Utils.isCheckedStats(
                                  selectedFeatures,
                                  item
                                )}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedFeatures({
                                      ...selectedFeatures,
                                      statistics: [
                                        ...selectedFeatures.statistics,
                                        Utils.findSelectedStats(item),
                                      ],
                                    });
                                  } else {
                                    setSelectedFeatures({
                                      ...selectedFeatures,
                                      statistics: Utils.filterStatistics(
                                        item,
                                        selectedFeatures
                                      ),
                                    });
                                  }
                                }}
                                id={item.split(" ").join("").toLowerCase()}
                                type="checkbox"
                                className="w-4 h-4 text-blue-600 bg-gray-100 rounded border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                              />
                              <label
                                onClick={(e: any) => {
                                  e.preventDefault();
                                  e.target.previousElementSibling.click();
                                }}
                                htmlFor={item.split(" ").join("").toLowerCase()}
                                className="ml-4 text-sm font-medium text-gray-200"
                              >
                                {item}
                              </label>
                            </div>
                          );
                        })}
                      </details>{" "}
                    </div>
                  </div>{" "}
                </div>

                <div className="lg:p-6 md:p-6 sm:p-6 p-3 rounded-b bg-[#2b2d31]">
                  <div className="flex items-center cursor-pointer mb-4">
                    <input
                      onChange={() => {
                        if (saveToDevice) {
                          setSaveToDevice(false);
                          localStorage.setItem(
                            "defaultOptions_enabled",
                            "false"
                          );
                        } else {
                          setSaveToDevice(true);
                          localStorage.setItem(
                            "defaultOptions_enabled",
                            "true"
                          );
                        }
                      }}
                      checked={saveToDevice}
                      id={"defaultOptions_enabled"}
                      type="checkbox"
                      className="w-[21px] h-[21px] text-blue-600 bg-gray-100 rounded  border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                    />
                    <label
                      onClick={(e: any) => {
                        e.preventDefault();
                        e.target.previousElementSibling.click();
                      }}
                      htmlFor={"defaultOptions_enabled"}
                      className="pl-2 text-white font-mono"
                      style={{
                        fontSize: "18px",
                      }}
                    >
                      Save options to device
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        if (
                          JSON.stringify(selectedFeatures) ===
                          JSON.stringify(defaultOptions)
                        ) {
                          return setShowLargeModal(false);
                        }
                        setOldSelected(selectedFeatures);
                        setShowLargeModal(false);
                        const savetodevice =
                          localStorage.getItem("defaultOptions_enabled") ===
                          "true";
                        if (savetodevice) {
                          localStorage.setItem(
                            "defaultOptions",
                            JSON.stringify(selectedFeatures)
                          );
                        }
                        toast.success(
                          "Successfully saved options" +
                          (savetodevice ? " to device" : ""),
                          {
                            position: "top-right",
                            autoClose: 3000,
                            hideProgressBar: false,
                            closeOnClick: true,
                            pauseOnHover: true,
                            draggable: true,
                            progress: undefined,
                          }
                        );
                      }}
                      type="button"
                      className="button-green text-gray-200"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setSelectedFeatures(
                          oldSelected ? oldSelected : defaultOptions
                        );
                        setShowLargeModal(false);
                      }}
                      type="button"
                      className="button-cancel text-gray-200"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Dialog>
      </Transition>
      <main className="home-container flex flex-1 flex-col justify-center py-10 sm:py-16">
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <section className="home-intro">
            <h1 className="home-title">Explore your Discord data</h1>
            <p className="home-description">
              See your profile, servers, connections and activity from your Discord data export.
            </p>
            <Link href="/demo" className="dashboard-action dashboard-action-secondary home-demo">
              View a demo <IconArrowRight size={18} aria-hidden="true" />
            </Link>
          </section>

          <section
            id="file"
            className="dashboard-card home-import"
            aria-labelledby="import-title"
            onDragOver={(event) => {
              event.preventDefault();
              if (!loading) setDragging(true);
            }}
            onDragLeave={(event) => {
              if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
                setDragging(false);
              }
            }}
            onDrop={(event) => {
              event.preventDefault();
              onUpload(event.dataTransfer.files);
            }}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 id="import-title" className="dashboard-heading">Import your export</h2>
              <button type="button" className="home-nav-action" onClick={() => setShowLargeModal(true)} disabled={!!loading}>
                More options
              </button>
            </div>

            {loading ? (
              <div className="home-dropzone" aria-busy="true">
                <IconLoader2 size={28} className="animate-spin" aria-hidden="true" />
                <div role="status">
                  <p className="font-semibold">{typeof loading === "string" ? loading.split("|||")[0] : "Importing…"}</p>
                  {typeof loading === "string" && <p className="home-muted text-sm">{loading.split("|||")[1]}</p>}
                </div>
                <div className="w-full max-w-60">
                  <Line percent={percent} strokeWidth={4} strokeColor="#818cf8" />
                </div>
                {cancel ? (
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <span className="text-sm">Cancel this import?</span>
                    <button type="button" className="home-nav-action" onClick={() => window.location.reload()}>Confirm</button>
                    <button type="button" className="home-nav-action" onClick={() => setCancel(false)}>Keep importing</button>
                  </div>
                ) : (
                  <button type="button" className="home-nav-action" onClick={() => setCancel(true)}>Cancel import</button>
                )}
              </div>
            ) : (
              <label id="dropzone-label" htmlFor="dropzone-file" className="home-dropzone" data-dragging={dragging}>
                <span className="home-upload-icon"><IconUpload size={26} aria-hidden="true" /></span>
                <span className="font-semibold">{dragging ? "Drop the file here" : "Drop your ZIP here"}</span>
                <span className="dashboard-action">Choose a file</span>
                <span className="home-muted text-sm">Discord export (.zip) or saved dashboard (.json)</span>
                <input
                  id="dropzone-file"
                  type="file"
                  className="sr-only"
                  accept=".zip,.json"
                  onChange={(event) => {
                    onUpload(event.currentTarget.files);
                    event.currentTarget.value = "";
                  }}
                />
              </label>
            )}

            {error && <p className="home-error mt-3 text-sm" role="alert">{error}</p>}
            <p className="home-muted mt-4 flex items-start gap-2 text-sm">
              <IconShieldCheck size={19} className="shrink-0" aria-hidden="true" />
              <span>Your archive is processed in your browser. Partial ZIP exports work when Account is included.</span>
            </p>
          </section>
        </div>
        <Privacy />
      </main>

      <footer className="home-footer">
        <div className="home-container flex flex-wrap items-center gap-x-5 gap-y-2 py-5 text-sm">
          <Link href="/privacy">Privacy</Link>
          <Link href="/discord">Discord community</Link>
          <a href="https://github.com/peterhanania/Discord-Package">Original project</a>
        </div>
      </footer>
    </div>
  );
}
