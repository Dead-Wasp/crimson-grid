// THIS IS A DARKPACK UI FILE
import type React from 'react';
import { memo, useMemo } from 'react';
import { useBackend, useSharedState } from 'tgui/backend';
import { Window } from 'tgui/layouts';
import { Box, Icon, Stack } from 'tgui-core/components';
import type { BooleanLike } from 'tgui-core/react';

import { ScreenBackgrounds } from './ScreenBackgrounds';
import { ScreenBrowser } from './ScreenBrowser';
import { ScreenCamera } from './ScreenCamera'; // CRIMSON EDIT ADDITION - phone media
import { ScreenContacts } from './ScreenContacts';
import { type EndpostPost, ScreenEndpostFeed } from './ScreenEndpostFeed'; // CORVAX EDIT CHANGE - comments, replies and likes in EndPost. ORIGINAL: import { ScreenEndpost } from './ScreenEndpost';
import { ScreenGallery } from './ScreenGallery'; // CRIMSON EDIT ADDITION - phone media
import { ScreenHome } from './ScreenHome';
import { ScreenCalling, ScreenInCall } from './ScreenInCall';
import { ScreenMessages } from './ScreenMessages';
import { ScreenPhone } from './ScreenPhone';
import { ScreenRecents } from './ScreenRecents';
import { ScreenSettings } from './ScreenSettings';
import { ScreenSoundSettings } from './ScreenSoundSettings';
import { ScreenSoundSettingsNotificationSound } from './ScreenSoundSettings_NotificationSound';

export type Contact = {
  name: string;
  number: string;
};

export type PhoneHistoryEntry = {
  type: string;
  type_tooltip: string;
  name: string;
  number: string;
  time: string;
};

export type Comment = {
  body: string;
  author: string;
  time_stamp: string;
};

export type Message = {
  body: string;
  caption: string;
  author: string;
  time_stamp: string;
  comments: Comment[];
};

export type NewscasterChannel = {
  censored: BooleanLike;
  messages: Message[];
};

export type NewscasterChannelEntry = {
  name: string;
  censored: BooleanLike;
  ref: string;
};
// CRIMSON EDIT ADDITION START - phone media
export type PhonePhoto = { id: number; url: string };
export type GroupMember = { number: string; name: string };
export type GroupMessage = {
  sender_name: string;
  number: string;
  message_text: string;
  time: string;
  is_outgoing: BooleanLike;
  photo: string | null;
  system: BooleanLike;
};
export type GroupChat = {
  id: number;
  name: string;
  members: GroupMember[];
  last_message_text: string;
  last_timestamp: number;
};
// CRIMSON EDIT ADDITION END - phone media

export type ConversationMessage = {
  message_text: string;
  is_outgoing: BooleanLike;
  time: string;
  photo: string | null; // CRIMSON EDIT ADDITION - phone media
};

export type Conversation = {
  number: string;
  contact_name: string;
  last_timestamp: number;
  last_message_text: string;
};

export type Data = {
  phone_calling: BooleanLike;
  phone_in_call: BooleanLike;
  phone_ringing: BooleanLike;
  my_number: string;
  choosed_number: string;
  calling_user?: string;
  ringer: BooleanLike;
  vibration: BooleanLike;
  speaker_mode: BooleanLike;
  muted: BooleanLike;
  notification_sound: string; // CRIMSON EDIT ADDITION - notification sounds
  notification_sounds: string[]; // CRIMSON EDIT ADDITION - notification sounds
  time: string;
  date: string;
  background_url?: string;
  custom_background?: string;

  published_numbers: Contact[];
  sim_published: BooleanLike;
  our_contacts: Contact[];
  our_blocked_contacts: Contact[];

  phone_history: PhoneHistoryEntry[];

  newscaster_channels: NewscasterChannelEntry[];
  viewing_channel: null | NewscasterChannel;

  conversations: Conversation[];
  current_conversation_messages: ConversationMessage[];
  // CRIMSON EDIT ADDITION START - phone media
  phone_photos: PhonePhoto[];
  phone_photos_max: number;
  camera_aiming: BooleanLike;
  camera_selfie: BooleanLike;
  /** Url of the shot waiting to be saved or thrown away */
  camera_pending: string | null;
  /** A phone that only dials and takes calls */
  calls_only: BooleanLike;
  group_chats: GroupChat[];
  current_group: (GroupChat & { messages: GroupMessage[] }) | null;
  group_max_members: number;
  // CRIMSON EDIT ADDITION END - phone media

  // CORVAX EDIT ADDITION START - EndPost feed
  posts: EndpostPost[];
  endpost_username: string | null;
  show_endpost_registration: BooleanLike;
  endpost_notifications: BooleanLike;
  is_admin: BooleanLike;
  // CORVAX EDIT ADDITION END - EndPost feed
};

export enum NavigableApps {
  Browser,
  Phone,
  Recents,
  Contacts,
  Messages,
  IRC,
  Backgrounds,
  Settings,
  SoundSettings,
  SoundSettingsNotificationSound, // CRIMSON EDIT ADDITION - notification sounds
  Endpost,
  // CRIMSON EDIT ADDITION START - phone media
  Camera,
  Gallery,
  // CRIMSON EDIT ADDITION END - phone media
}

const PhysicalScreen = memo(
  (props: {
    app: NavigableApps | null;
    setApp: React.Dispatch<React.SetStateAction<NavigableApps | null>>;
    phoneCalling: boolean;
    phoneInCall: boolean;
    phoneRinging: boolean;
  }) => {
    const { app, setApp, phoneCalling, phoneInCall, phoneRinging } = props;

    const [enteredNumber, setEnteredNumber] = useSharedState(
      'enteredNumber',
      '',
    );

    const browserComponent = useMemo(() => {
      if (app === NavigableApps.Browser) {
        return <ScreenBrowser setApp={setApp} />;
      }
      return null;
    }, [app, setApp]);

    const screenContent = useMemo(() => {
      if (phoneCalling) {
        return <ScreenCalling />;
      } else if (phoneInCall || phoneRinging) {
        return <ScreenInCall />;
      }

      if (browserComponent) {
        return browserComponent;
      }

      switch (app) {
        case NavigableApps.Phone:
          return (
            <ScreenPhone
              enteredNumber={enteredNumber}
              setEnteredNumber={setEnteredNumber}
              setApp={setApp}
            />
          );
        case NavigableApps.Contacts:
          return (
            <ScreenContacts
              enteredNumber={enteredNumber}
              setEnteredNumber={setEnteredNumber}
              setApp={setApp}
            />
          );
        case NavigableApps.Recents:
          return (
            <ScreenRecents
              enteredNumber={enteredNumber}
              setEnteredNumber={setEnteredNumber}
              setApp={setApp}
            />
          );
        case NavigableApps.Messages:
          return (
            <ScreenMessages
              enteredNumber={enteredNumber}
              setEnteredNumber={setEnteredNumber}
              setApp={setApp}
            />
          );
        // CRIMSON EDIT ADDITION START - phone media
        case NavigableApps.Camera:
          return <ScreenCamera setApp={setApp} />;
        case NavigableApps.Gallery:
          return <ScreenGallery setApp={setApp} />;
        // CRIMSON EDIT ADDITION END - phone media
        case NavigableApps.Backgrounds:
          return <ScreenBackgrounds setApp={setApp} />;
        case NavigableApps.Settings:
          return <ScreenSettings setApp={setApp} />;
        case NavigableApps.SoundSettings:
          return <ScreenSoundSettings setApp={setApp} />;
        // CRIMSON EDIT ADDITION START - notification sounds
        case NavigableApps.SoundSettingsNotificationSound:
          return <ScreenSoundSettingsNotificationSound setApp={setApp} />;
        // CRIMSON EDIT ADDITION END - notification sounds
        case NavigableApps.Endpost:
          // CORVAX EDIT CHANGE START - comments, replies and likes in EndPost; phone numbers in it open the dial pad. ORIGINAL: return <ScreenEndpost setApp={setApp} />;
          return (
            <ScreenEndpostFeed
              setApp={setApp}
              setEnteredNumber={setEnteredNumber}
            />
          );
        // CORVAX EDIT CHANGE END
        default:
          return <ScreenHome setApp={setApp} />;
      }
    }, [
      app,
      setApp,
      phoneCalling,
      phoneInCall,
      phoneRinging,
      browserComponent,
      enteredNumber,
      setEnteredNumber,
    ]);

    return screenContent;
  },
);

const NavigationBar = memo(
  (props: {
    app: NavigableApps | null;
    setApp: React.Dispatch<React.SetStateAction<NavigableApps | null>>;
    act: any;
  }) => {
    const { app, setApp, act } = props;

    let textColor = '#fff';
    if (
      app === NavigableApps.Browser ||
      app === NavigableApps.Phone ||
      app === NavigableApps.Contacts ||
      app === NavigableApps.Recents ||
      app === NavigableApps.Messages ||
      app === NavigableApps.IRC ||
      app === NavigableApps.Endpost
    ) {
      textColor = '#000';
    }

    let backgroundColor: string | null = null;
    if (
      app === NavigableApps.Browser ||
      app === NavigableApps.Phone ||
      app === NavigableApps.Contacts ||
      app === NavigableApps.Recents ||
      app === NavigableApps.Messages ||
      app === NavigableApps.IRC ||
      app === NavigableApps.Endpost
    ) {
      backgroundColor = '#0004';
    }

    return (
      <Box
        position="fixed"
        bottom={0}
        left={0}
        right={0}
        height={3}
        style={{ zIndex: 100 }}
      >
        <Stack
          fill
          textColor={textColor}
          backgroundColor={backgroundColor}
          align="center"
          justify="space-around"
        >
          <Stack.Item width={8} height="100%">
            <Stack align="center" justify="center" fill>
              <Stack.Item>
                <Icon name="bars" size={1.5} />
              </Stack.Item>
            </Stack>
          </Stack.Item>
          <Stack.Item
            onClick={() => {
              act('viewing_newscaster_channel', { ref: null });
              setApp(null);
            }}
            className="Telephone__HomeButton"
            width={8}
            height="100%"
          >
            <Stack align="center" justify="center" fill>
              <Stack.Item>
                <Icon name="square-o" size={1.5} />
              </Stack.Item>
            </Stack>
          </Stack.Item>
          <Stack.Item
            onClick={() => {
              act('viewing_newscaster_channel', { ref: null });
              setApp(null);
            }}
            className="Telephone__HomeButton"
            width={8}
            height="100%"
          >
            <Stack align="center" justify="center" fill>
              <Stack.Item>
                <Icon name="chevron-left" size={1.5} />
              </Stack.Item>
            </Stack>
          </Stack.Item>
        </Stack>
      </Box>
    );
  },
);

export const Telephone = (props) => {
  const { act, data } = useBackend<Data>();
  let [app, setApp] = useSharedState<NavigableApps | null>( // CRIMSON EDIT: ORIGINAL: const [app, setApp] = useSharedState<NavigableApps | null>(
    'telephone_state',
    null,
  );
  // CRIMSON EDIT ADDITION START
  const setAppOriginal = setApp;
  setApp = (nextState) => {
    act('clicksound');
    return setAppOriginal(nextState);
  };
  // CRIMSON EDIT ADDITION END
  // CRIMSON EDIT ADDITION START - phone media
  // A payphone has no home screen and no apps: it stays on the dialer
  const callsOnly = !!data.calls_only;
  if (callsOnly) {
    app = NavigableApps.Phone;
  }
  // CRIMSON EDIT ADDITION END - phone media

  return (
    <Window width={285} height={530}>
      <Window.Content fitted>
        <PhysicalScreen
          app={app}
          setApp={setApp}
          phoneCalling={!!data.phone_calling}
          phoneInCall={!!data.phone_in_call}
          phoneRinging={!!data.phone_ringing}
        />
        {!callsOnly && <NavigationBar app={app} setApp={setApp} act={act} />}
      </Window.Content>
    </Window>
  );
};
