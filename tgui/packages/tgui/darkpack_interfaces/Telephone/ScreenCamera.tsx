// THIS IS A CRIMSON UI FILE
import type React from 'react';
import { useBackend } from 'tgui/backend';
import { Box, Icon, Stack } from 'tgui-core/components';

import { type Data, NavigableApps } from '.';

export const ScreenCamera = (props: {
  setApp: React.Dispatch<React.SetStateAction<NavigableApps | null>>;
}) => {
  const { setApp } = props;
  const { act, data } = useBackend<Data>();
  const {
    phone_photos,
    phone_photos_max,
    camera_aiming,
    camera_selfie,
    camera_pending,
  } = data;
  const latest = phone_photos[phone_photos.length - 1];
  const full = phone_photos.length >= phone_photos_max;
  /** The shot waiting to be saved or thrown away takes the viewfinder over */
  const shown = camera_pending || latest?.url;

  const hint = camera_pending
    ? 'Сохранить снимок?'
    : camera_aiming
      ? 'Выберите, что снять'
      : full
        ? 'Галерея заполнена'
        : !latest && 'Снимков пока нет';

  return (
    <Stack vertical fill backgroundColor="#000" textColor="#fff">
      <Stack.Item grow style={{ position: 'relative', overflow: 'hidden' }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(#2b2b2b, #0a0a0a)',
          }}
        >
          {shown ? (
            <img
              src={shown}
              alt="Фотография"
              style={{
                width: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
                imageRendering: 'pixelated',
                opacity: camera_aiming ? 0.35 : 1,
              }}
            />
          ) : (
            <Icon name="camera" size={5} color="#444" />
          )}
        </div>
        {!!hint && (
          <Box
            position="absolute"
            bottom={1}
            width="100%"
            textAlign="center"
            style={{ textShadow: '0 0 4px #000' }}
          >
            {hint}
          </Box>
        )}
      </Stack.Item>
      {camera_pending ? (
        <Stack.Item pt={2} pb={2} mb={6}>
          <Stack align="center" justify="space-around">
            <Stack.Item
              width={6}
              textAlign="center"
              style={{ cursor: 'pointer' }}
              onClick={() => act('photo_discard')}
            >
              <Icon name="trash" size={2} color="#e57373" />
              <Box fontSize={0.9}>Удалить</Box>
            </Stack.Item>
            <Stack.Item>
              <Box width={5} height={5} />
            </Stack.Item>
            <Stack.Item
              width={6}
              textAlign="center"
              style={{ cursor: 'pointer' }}
              onClick={() => act('photo_keep')}
            >
              <Icon name="check" size={2} color="#81c784" />
              <Box fontSize={0.9}>Сохранить</Box>
            </Stack.Item>
          </Stack>
        </Stack.Item>
      ) : (
        <Stack.Item pt={2} pb={2} mb={6}>
          <Stack align="center" justify="space-around">
            <Stack.Item
              width={5}
              textAlign="center"
              style={{ cursor: 'pointer' }}
              onClick={() => setApp(NavigableApps.Gallery)}
            >
              <Icon name="images" size={2} />
              <Box fontSize={0.9}>
                {phone_photos.length}/{phone_photos_max}
              </Box>
            </Stack.Item>
            <Stack.Item>
              <Box
                width={5}
                height={5}
                backgroundColor={camera_aiming ? '#d32f2f' : '#fff'}
                style={{
                  cursor: full && !camera_aiming ? 'default' : 'pointer',
                  borderRadius: '50%',
                  border: '0.4em solid #000',
                  boxShadow: '0 0 0 0.2em #fff',
                  opacity: full && !camera_aiming ? 0.35 : 1,
                }}
                onClick={() => act('camera_shoot')}
              />
            </Stack.Item>
            <Stack.Item
              width={5}
              textAlign="center"
              style={{ cursor: 'pointer' }}
              onClick={() => act('camera_flip')}
            >
              <Icon name="camera-rotate" size={2} />
              <Box fontSize={0.9}>{camera_selfie ? 'Селфи' : 'Обычная'}</Box>
            </Stack.Item>
          </Stack>
        </Stack.Item>
      )}
    </Stack>
  );
};
