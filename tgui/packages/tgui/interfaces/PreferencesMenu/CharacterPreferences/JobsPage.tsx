import { type PropsWithChildren, type ReactNode, useState } from 'react';
import { useBackend } from 'tgui/backend';
import { Color } from 'tgui-core/color';
import {
  Box,
  Button,
  Dropdown,
  Floating,
  Stack,
  Tooltip,
} from 'tgui-core/components';
import { classes } from 'tgui-core/react';

// CORVAX EDIT ADD - per-job character slot dropdown
import { JobSlotDropdown } from '../../../corvax/JobSlotDropdown';
import { DEPARTMENTS_RU, EXP_TYPES_RU, JOBS_RU } from '../../../corvax/ru_jobs';
import { JobTooltip } from '../../common/JobTooltip';
import {
  createSetPreference,
  type Job,
  JoblessRole,
  JobPriority,
  type PreferencesMenuData,
} from '../types';
import { useServerPrefs } from '../useServerPrefs';

const PRIORITY_BUTTON_SIZE = '18px';
// CORVAX EDIT ADD - JOB_SLOTS: the options column sizes to its content, so every variant gets the same width to keep the slot buttons in one vertical line
const JOB_OPTIONS_WIDTH = '126px';

type PriorityButtonProps = {
  name: string;
  color: string;
  modifier?: string;
  enabled: boolean;
  onClick: () => void;
};

function PriorityButton(props: PriorityButtonProps) {
  const className = `PreferencesMenu__Jobs__departments__priority`;

  return (
    <Stack.Item height={PRIORITY_BUTTON_SIZE} width={PRIORITY_BUTTON_SIZE}>
      <Button
        className={classes([
          className,
          props.modifier && `${className}--${props.modifier}`,
        ])}
        color={props.enabled ? props.color : 'white'}
        circular
        onClick={props.onClick}
        tooltip={props.name}
        tooltipPosition="bottom"
        height="100%"
        width="100%"
      />
    </Stack.Item>
  );
}

type CreateSetPriority = (priority: JobPriority | null) => () => void;

const createSetPriorityCache: Record<string, CreateSetPriority> = {};

function createCreateSetPriorityFromName(jobName: string): CreateSetPriority {
  if (createSetPriorityCache[jobName] !== undefined) {
    return createSetPriorityCache[jobName];
  }

  const perPriorityCache: Map<JobPriority | null, () => void> = new Map();

  function createSetPriority(priority: JobPriority | null) {
    const existingCallback = perPriorityCache.get(priority);
    if (existingCallback !== undefined) {
      return existingCallback;
    }

    function setPriority() {
      const { act } = useBackend<PreferencesMenuData>();

      act('set_job_preference', {
        job: jobName,
        level: priority,
      });
    }

    perPriorityCache.set(priority, setPriority);
    return setPriority;
  }

  createSetPriorityCache[jobName] = createSetPriority;

  return createSetPriority;
}

function PriorityHeaders() {
  const className = 'PreferencesMenu__Jobs__PriorityHeader';

  return (
    <Stack.Item>
      <Stack>
        <Stack.Item grow />

        <Stack.Item className={className}>Откл.</Stack.Item>

        <Stack.Item className={className}>Низк.</Stack.Item>

        <Stack.Item className={className}>Сред.</Stack.Item>

        <Stack.Item className={className}>Выс.</Stack.Item>
      </Stack>
    </Stack.Item>
  );
}

type PriorityButtonsProps = {
  createSetPriority: CreateSetPriority;
  isOverflow: boolean;
  priority: JobPriority | null;
  jobName: string; // CORVAX EDIT ADD - per-job character slot dropdown
};

function PriorityButtons(props: PriorityButtonsProps) {
  const { createSetPriority, isOverflow, priority, jobName } = props; // CORVAX EDIT CHANGE - ORIGINAL: const { createSetPriority, isOverflow, priority } = props;

  return (
    <Stack
      className="options"
      pl={'0.3em'}
      pt={'0.2em'}
      justify="flex-end"
      height="stretch"
      align="center" // CORVAX EDIT ADD - JOB_SLOTS: rows grow taller with an assigned character's name; keep the controls centred
      width={JOB_OPTIONS_WIDTH} // CORVAX EDIT ADD - JOB_SLOTS
    >
      {/* CORVAX EDIT ADD START - per-job character slot dropdown, pinned to the left of the column so it lines up across rows; the priorities stay right-aligned under their headers */}
      <Stack.Item style={{ marginRight: 'auto' }}>
        <JobSlotDropdown name={jobName} />
      </Stack.Item>
      {/* CORVAX EDIT ADD END */}
      {isOverflow ? (
        <>
          <PriorityButton
            name="Откл."
            modifier="off"
            color="light-grey"
            enabled={!priority}
            onClick={createSetPriority(null)}
          />

          <PriorityButton
            name="Вкл."
            color="green"
            enabled={!!priority}
            onClick={createSetPriority(JobPriority.High)}
          />
        </>
      ) : (
        <>
          <PriorityButton
            name="Откл."
            modifier="off"
            color="light-grey"
            enabled={!priority}
            onClick={createSetPriority(null)}
          />

          <PriorityButton
            name="Низк."
            color="red"
            enabled={priority === JobPriority.Low}
            onClick={createSetPriority(JobPriority.Low)}
          />

          <PriorityButton
            name="Сред."
            color="yellow"
            enabled={priority === JobPriority.Medium}
            onClick={createSetPriority(JobPriority.Medium)}
          />

          <PriorityButton
            name="Выс."
            color="green"
            enabled={priority === JobPriority.High}
            onClick={createSetPriority(JobPriority.High)}
          />
        </>
      )}
    </Stack>
  );
}

type JobRowProps = {
  className?: string;
  job: Job;
  isTop: boolean;
  isOnly: boolean;
  name: string;
  dragging: number;
  setDragging: (dragging: number) => void;
  hoveringOver: string;
  setHoveringOver: (hoveringOver: string) => void;
};

function JobRow(props: JobRowProps) {
  const { act, data } = useBackend<PreferencesMenuData>();
  const {
    className,
    job,
    name,
    isTop,
    isOnly,
    dragging,
    setDragging,
    hoveringOver,
    setHoveringOver,
  } = props;
  const {
    character_profiles,
    overflow_role,
    job_preferences,
    job_required_experience,
    job_days_left,
  } = data;

  const isOverflow = overflow_role === name;
  const job_preference = job_preferences.find((pref) => pref.job === name);
  const priority = job_preference?.priority ?? null;
  const assignedProfileSlot = job_preference?.assigned_profile_slot ?? null;

  const createSetPriority = createCreateSetPriorityFromName(name);

  const experienceNeeded = job_required_experience?.[name];
  const daysLeft = job_days_left ? job_days_left[name] : 0;

  // DARKPACK EDIT ADD START -  ALTERNATIVE_JOB_TITLES
  const alt_title_selected = data.job_alt_titles[name]
    ? data.job_alt_titles[name]
    : name;
  // DARKPACK EDIT ADD END

  let rightSide: ReactNode;

  if (experienceNeeded) {
    const { experience_type, required_playtime } = experienceNeeded;
    const hoursNeeded = Math.ceil(required_playtime / 60);

    rightSide = (
      <Stack pr={1}>
        <Stack.Item grow textAlign="right" height="stretch">
          Нужно <b>{hoursNeeded}ч.</b>:{' '}
          {EXP_TYPES_RU[experience_type] || experience_type}
        </Stack.Item>
      </Stack>
    );
  } else if (daysLeft > 0) {
    rightSide = (
      <Stack pr={1}>
        <Stack.Item grow textAlign="right" height="stretch">
          Нужно еще дней: <b>{daysLeft}</b>
        </Stack.Item>
      </Stack>
    );
  } else if (data.job_bans && data.job_bans.indexOf(name) !== -1) {
    rightSide = (
      <Stack pr={1}>
        <Stack.Item grow textAlign="right" height="stretch">
          <b>Забанен</b>
        </Stack.Item>
      </Stack>
    );
    // CORVAX EDIT ADD START - JOB_SLOTS: the character who would join cannot take the job; the slot dropdown stays so another character can be picked
  } else if (data.job_unavailable?.[name]) {
    rightSide = (
      <Stack
        className="options"
        pl={'0.3em'}
        pt={'0.2em'}
        width={JOB_OPTIONS_WIDTH}
        align="center"
        height="stretch"
        g={0}
      >
        <Stack.Item>
          <JobSlotDropdown name={name} />
        </Stack.Item>
        <Stack.Item grow textAlign="center">
          <Tooltip content={data.job_unavailable[name]} position="bottom-end">
            <b>Недоступно</b>
          </Tooltip>
        </Stack.Item>
      </Stack>
    );
    // CORVAX EDIT ADD END
  } else {
    rightSide = (
      <PriorityButtons
        createSetPriority={createSetPriority}
        isOverflow={isOverflow}
        priority={priority}
        jobName={name} // CORVAX EDIT ADD - per-job character slot dropdown
      />
    );
  }

  return (
    <Stack.Item
      className={className}
      mt={0}
      style={{
        borderTop: `${isTop ? null : '0px'}`,
      }}
    >
      <Stack align="top" g={0}>
        <Stack.Item grow={1.5}>
          <Stack vertical g={0} fill>
            <Stack.Item
              className={`job-name${hoveringOver === name ? ' hovered' : ''}`}
              pl={'0.3em'}
              pt={'0.2em'}
              pb={isOnly ? '0.2em' : 0}
              opacity={data.job_unavailable?.[name] ? 0.5 : 1} // CORVAX EDIT ADD - JOB_SLOTS
              grow
              onDragOver={(e) => {
                e.preventDefault();
              }}
              onDragEnter={(e) => {
                setHoveringOver(name);
              }}
              //   onDragLeave={(e) => {
              //     setHoveringOver('');
              //   }}
              onDrop={() => {
                act('set_job_to_profile', {
                  job: name,
                  profile: dragging + 1, // +1 because UI is 0-indexed but DM is 1-indexed
                });
                setDragging(-1);
                setHoveringOver('');
              }}
            >
              <Tooltip
                content={
                  <JobTooltip
                    description={job.description}
                    restrictions={job.restrictions}
                  />
                }
                position="bottom-start"
              >
                {
                  // DARKPACK EDIT CHANGE START - ALTERNATIVE_JOB_TITLES - ORIGINAL: {name}
                  !job.alt_titles ? (
                    JOBS_RU[name] || name // CORVAX EDIT CHANGE - ORIGINAL: name
                  ) : (
                    <Box position="relative">
                      <Dropdown
                        width="100%"
                        // CORVAX EDIT CHANGE START - ORIGINAL: options={job.alt_titles}
                        options={job.alt_titles.map((title) => ({
                          displayText: JOBS_RU[title] || title,
                          value: title,
                        }))}
                        displayText={
                          JOBS_RU[alt_title_selected] || alt_title_selected
                        }
                        // CORVAX EDIT CHANGE END
                        selected={alt_title_selected}
                        menuWidth="25"
                        onSelected={(value) =>
                          act('set_job_title', {
                            job: name,
                            new_title: value,
                          })
                        }
                      />
                    </Box>
                  )
                  // DARKPACK EDIT CHANGE END
                }
              </Tooltip>
            </Stack.Item>
            {assignedProfileSlot !== null && (
              <Stack.Item grow>
                <Stack align="center">
                  <Stack.Item
                    ml={1}
                    color="var(--color-secondary)"
                    fontSize="0.95em"
                  >
                    ↳ <i>{character_profiles[assignedProfileSlot - 1]}</i>
                  </Stack.Item>
                  <Stack.Item>
                    <Button
                      icon="times"
                      color="transparent"
                      onClick={() => {
                        act('set_job_to_profile', {
                          job: name,
                          profile: -1,
                        });
                      }}
                    />
                  </Stack.Item>
                </Stack>
              </Stack.Item>
            )}
          </Stack>
        </Stack.Item>
        <Stack.Item grow height="stretch">
          {rightSide}
        </Stack.Item>
      </Stack>
    </Stack.Item>
  );
}

type DepartmentProps = {
  department: string;
  dragging: number;
  setDragging: (dragging: number) => void;
  hoveringOver: string;
  setHoveringOver: (hoveringOver: string) => void;
} & PropsWithChildren;

function Department(props: DepartmentProps) {
  const { children, department: name, dragging, setDragging } = props;
  const className = `PreferencesMenu__Jobs__departments--${name}`;

  const data = useServerPrefs();
  if (!data) return;

  const { departments, jobs, jobs_sorted } = data.jobs;
  const department = departments[name];

  // This isn't necessarily a bug, it's like this
  // so that you can remove entire departments without
  // having to edit the UI.
  // This is used in events, for instance.
  if (!department) {
    return null;
  }

  const jobsForDepartment = jobs_sorted
    .map((jobName) => [jobName, jobs[jobName]] as const)
    .filter(([, job]) => job.department === name);

  return (
    <Stack.Item
      style={{ '--department-color': department.color } as React.CSSProperties}
    >
      <Stack fill vertical g={0}>
        <Stack.Item>
          <Box
            bold
            px={1}
            py="2px"
            mb={0.5}
            width="100%"
            style={{
              backgroundColor: department.color || '#888888',
              color: Color.fromHex(department.color || '#888888')
                .darken(80)
                .toString(),
            }}
          >
            {DEPARTMENTS_RU[name] || name}
          </Box>
        </Stack.Item>
        {jobsForDepartment.map(([name, job], index) => {
          return (
            <JobRow
              className={classes([
                'PreferencesMenu__Jobs__departments',
                className,
                name === department.head && 'head',
              ])}
              key={name}
              job={job}
              name={name}
              isTop={index === 0}
              isOnly={jobsForDepartment.length === 1}
              dragging={dragging}
              setDragging={setDragging}
              hoveringOver={props.hoveringOver}
              setHoveringOver={props.setHoveringOver}
            />
          );
        })}
      </Stack>

      {children}
    </Stack.Item>
  );
}

function JoblessRoleDropdown(props) {
  const { act, data } = useBackend<PreferencesMenuData>();
  const selected = data.character_preferences.misc.joblessrole;

  const options = [
    {
      displayText: `Играть за ${JOBS_RU[data.overflow_role] || data.overflow_role}, если нет мест`,
      value: JoblessRole.BeOverflow,
    },
    {
      displayText: `Случайная должность, если нет мест`,
      value: JoblessRole.BeRandomJob,
    },
    {
      displayText: `Вернуться в лобби, если нет мест`,
      value: JoblessRole.ReturnToLobby,
    },
  ];

  const selection = options?.find(
    (option) => option.value === selected,
  )?.displayText;

  return (
    <Box position="absolute" right={0} width="30%">
      <Dropdown
        width="100%"
        selected={selection}
        onSelected={createSetPreference(act, 'joblessrole')}
        options={options}
      />
    </Box>
  );
}

type CharacterSectionsProps = {
  dragging: number;
  setDragging: (dragging: number) => void;
  setHoveringOver: (hoveringOver: string) => void;
};

function CharacterSection(props: CharacterSectionsProps) {
  const { dragging, setDragging, setHoveringOver } = props;
  const { data } = useBackend<PreferencesMenuData>();
  const { character_profiles } = data;

  const [characterFloating, setCharacterFloating] = useState(false);

  return (
    <Floating
      placement="bottom-end"
      content={
        <Box
          className={classes([
            'PreferencesMenu__Jobs__characterMenu',
            dragging !== -1 && 'PreferencesMenu__Jobs__characterMenu--hidden',
          ])}
          width="75%"
        >
          <Stack vertical p={1}>
            <Stack.Item textAlign="center">
              Перетащите персонажа на должность, чтобы играть за него, если вам
              выпадет эта должность.
            </Stack.Item>
            <Stack.Item>
              <Stack wrap>
                {character_profiles.map((profile, index) => {
                  if (!profile) return null;
                  return (
                    <Stack.Item key={index}>
                      <Button
                        draggable
                        color="transparent"
                        onDragStart={() => {
                          // Deferred so the browser captures the drag image
                          // before the popup goes invisible
                          setTimeout(() => setDragging(index), 0);
                        }}
                        onDragEnd={() => {
                          setDragging(-1);
                          setHoveringOver('');
                        }}
                      >
                        {profile}
                      </Button>
                    </Stack.Item>
                  );
                })}
              </Stack>
            </Stack.Item>
          </Stack>
        </Box>
      }
    >
      <Button
        onClick={() => setCharacterFloating(!characterFloating)}
        icon={'angle-down'}
      >
        Показать персонажей
      </Button>
    </Floating>
  );
}

export function JobsPage() {
  const [dragging, setDragging] = useState(-1);
  const [hoveringOver, setHoveringOver] = useState('');

  return (
    <>
      <Stack>
        <Stack.Item grow>
          <CharacterSection
            dragging={dragging}
            setDragging={setDragging}
            setHoveringOver={setHoveringOver}
          />
        </Stack.Item>
        <Stack.Item>
          <JoblessRoleDropdown />
        </Stack.Item>
      </Stack>
      <Stack vertical fill>
        {/* // DARKPACK EDIT CHANGE, ORIGINAL: 15 */}
        <Stack.Item mt={10}>
          <Stack fill g={1} className="PreferencesMenu__Jobs">
            {
              // DARKPACK EDIT ADD START
            }
            <Stack.Item>
              <Stack vertical>
                <PriorityHeaders />
                <Department
                  department="Prince"
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
                <Department
                  department="Camarilla"
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
                <Department
                  department="Clinic"
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
                <Department
                  department="Church"
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
                <Department
                  department="Strip Club"
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
              </Stack>
            </Stack.Item>
            <Stack.Item mt={-3.9}>
              <Stack vertical>
                <PriorityHeaders />
                <Department
                  department="Anarch"
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
                <Department
                  department="Giovanni"
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
                <Department
                  department="Chantry"
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
                <Department
                  department="Manor"
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
                <Department
                  department="Sabbat"
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
                <Department
                  department="Garou Nation"
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
              </Stack>
            </Stack.Item>
            <Stack.Item>
              <Stack vertical>
                <PriorityHeaders />
                <Department
                  department="Pentex"
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
                <Department
                  department="Warehouse"
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
                <Department
                  department="Police"
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
                <Department
                  department="Society of Leopold"
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
                <Department
                  department="City Services"
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
                <Department
                  department="Citizen"
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
                <Department
                  department="Chinese Triad" // Crimson Grid edit - Added Triad
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
                <Department
                  department="Helios Overnight Services" // Crimson Grid edit - Added Helios Overnight Services
                  dragging={dragging}
                  setDragging={setDragging}
                  hoveringOver={hoveringOver}
                  setHoveringOver={setHoveringOver}
                />
              </Stack>
            </Stack.Item>
            {
              // DARKPACK EDIT ADD END
            }
          </Stack>
        </Stack.Item>
      </Stack>
    </>
  );
}
