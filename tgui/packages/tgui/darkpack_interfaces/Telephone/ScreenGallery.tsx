// THIS IS A CRIMSON UI FILE
import type React from 'react';
import { useState } from 'react';
import { useBackend } from 'tgui/backend';
import { Box, Icon, Stack } from 'tgui-core/components';

import { type Data, NavigableApps } from '.';

export const ScreenGallery = (props: {
  setApp: React.Dispatch<React.SetStateAction<NavigableApps | null>>;
}) => {
  const { setApp } = props;
  const { act, data } = useBackend<Data>();
  const { phone_photos } = data;
  const count = phone_photos.length;
  // Opens on the newest photo; a photo deleted under the pointer leaves it on the last one
  const [wanted, setWanted] = useState(count - 1);
  const index = Math.min(Math.max(wanted, 0), count - 1);
  const photo = phone_photos[index];

  return (
    <Stack vertical fill backgroundColor="#000" textColor="#fff">
      <Stack.Item>
        <Box pl={1} pr={1} pt={0.5} pb={0.5} fontSize={1.2}>
          <Stack align="center">
            <Stack.Item
              style={{ cursor: 'pointer' }}
              onClick={() => setApp(NavigableApps.Camera)}
            >
              <Icon name="camera" />
            </Stack.Item>
            <Stack.Item grow>Галерея</Stack.Item>
            {!!photo && (
              <Stack.Item
                style={{ cursor: 'pointer' }}
                onClick={() => act('photo_delete', { photo: photo.id })}
              >
                <Icon name="trash" />
              </Stack.Item>
            )}
          </Stack>
        </Box>
      </Stack.Item>
      {photo ? (
        <>
          <Stack.Item grow style={{ overflow: 'hidden' }}>
            <Stack fill align="center" justify="center">
              <img
                src={photo.url}
                alt="Фотография"
                style={{
                  width: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain',
                  imageRendering: 'pixelated',
                }}
              />
            </Stack>
          </Stack.Item>
          <Stack.Item>
            <Stack align="center" justify="space-around" pt={1}>
              <Stack.Item
                width={4}
                textAlign="center"
                style={{
                  cursor: 'pointer',
                  opacity: index > 0 ? 1 : 0.3,
                }}
                onClick={() => setWanted(Math.max(index - 1, 0))}
              >
                <Icon name="chevron-left" size={1.5} />
              </Stack.Item>
              <Stack.Item textAlign="center">
                {index + 1} из {count}
              </Stack.Item>
              <Stack.Item
                width={4}
                textAlign="center"
                style={{
                  cursor: 'pointer',
                  opacity: index < count - 1 ? 1 : 0.3,
                }}
                onClick={() => setWanted(Math.min(index + 1, count - 1))}
              >
                <Icon name="chevron-right" size={1.5} />
              </Stack.Item>
            </Stack>
          </Stack.Item>
          <Stack.Item pt={1} pb={1} mb={6}>
            <Stack justify="center" wrap>
              {phone_photos.map((thumb, thumbIndex) => (
                <Stack.Item key={thumb.id}>
                  <img
                    src={thumb.url}
                    alt="Фотография"
                    onClick={() => setWanted(thumbIndex)}
                    style={{
                      width: '2.4em',
                      height: '2.4em',
                      cursor: 'pointer',
                      imageRendering: 'pixelated',
                      border:
                        thumbIndex === index
                          ? '2px solid #fff'
                          : '2px solid transparent',
                    }}
                  />
                </Stack.Item>
              ))}
            </Stack>
          </Stack.Item>
        </>
      ) : (
        <Stack.Item grow>
          <Stack fill align="center" justify="center">
            <Stack.Item color="#aaa">Снимков пока нет.</Stack.Item>
          </Stack>
        </Stack.Item>
      )}
    </Stack>
  );
};
