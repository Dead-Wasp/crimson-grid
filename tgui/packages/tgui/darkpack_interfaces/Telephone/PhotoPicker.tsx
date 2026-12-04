import { Box, Button, Icon, Stack } from 'tgui-core/components';

import type { PhonePhoto } from '.';

export const PhotoPicker = (props: {
  photos: PhonePhoto[];
  onPick: (photo: PhonePhoto) => void;
  onClose: () => void;
}) => (
  <Box
    position="absolute"
    top={0}
    left={0}
    width="100%"
    textColor="#fff"
    height="100%"
    backgroundColor="rgba(0, 0, 0, 0.85)"
    style={{ zIndex: 10, overflowY: 'auto' }}
    p={1}
  >
    <Stack align="center" mb={1}>
      <Stack.Item grow>Прикрепить фото</Stack.Item>
      <Stack.Item>
        <Button onClick={props.onClose} icon="times" tooltip="Отмена" />
      </Stack.Item>
    </Stack>
    {props.photos.length ? (
      <Box
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '6px',
        }}
      >
        {props.photos.map((photo) => (
          <Box
            key={photo.id}
            onClick={() => props.onPick(photo)}
            style={{ cursor: 'pointer' }}
          >
            <img
              src={photo.url}
              alt="Фотография"
              style={{
                width: '100%',
                aspectRatio: '1',
                objectFit: 'contain',
                imageRendering: 'pixelated',
              }}
            />
          </Box>
        ))}
      </Box>
    ) : (
      <Box textAlign="center" color="#aaa" p={2}>
        <Icon name="images" /> Галерея пуста
      </Box>
    )}
  </Box>
);

/** The photo about to be sent, with a cross on its corner to take it off */
export const PhotoPreview = (props: { url: string; onRemove: () => void }) => (
  <Box mt={0.5} mb={0.5}>
    <PhotoThumb {...props} />
  </Box>
);

const PhotoThumb = (props: { url: string; onRemove: () => void }) => (
  <Box style={{ position: 'relative', display: 'inline-block', lineHeight: 0 }}>
    <img
      src={props.url}
      alt="Фотография"
      style={{ width: '5em', imageRendering: 'pixelated' }}
    />
    <Box
      onClick={props.onRemove}
      textAlign="center"
      style={{
        position: 'absolute',
        top: '2px',
        right: '2px',
        width: '1.4em',
        height: '1.4em',
        lineHeight: '1.4em',
        borderRadius: '50%',
        background: 'rgba(0, 0, 0, 0.7)',
        color: '#fff',
        cursor: 'pointer',
      }}
    >
      <Icon name="times" />
    </Box>
  </Box>
);
