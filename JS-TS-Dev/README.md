# System Tasks and Sensor Viewer (Terminal)

This is my assignment for Binaire Private Limited. It is a system monitor that runs in the terminal (like btop). It shows cpu, memory, disks, network and running processes. You control it with the keyboard.

It is NOT a browser app. It only runs in the terminal / command prompt / powershell.

## What it shows

- **cpu** - braille usage graph (cpu on top, gpu below when available), every core, load average, battery, uptime and clock
- **mem** - total, used, available, cache and swap
- **disks** - used and free space, read and write speed
- **net** - download and upload graph, speed, total data
- **proc** - list of all processes (pid, name, command, user, memory, cpu)

## Libraries used

I used a different library for each job, as the task said.

| Job | Library |
| --- | --- |
| UI in terminal | ink (React for terminal) |
| System info (cpu, memory, processes etc) | systeminformation |
| Login / sign up | firebase (only `@firebase/app` and `@firebase/auth`) |
| Run TypeScript | tsx and typescript |

## How to run

You need Node.js (I tested on version 26, 22 or more should work).

```
npm install --ignore-scripts
npm start
```

Make the terminal big for best look. Minimum size is 70 columns and 22 rows. If it is smaller, the app shows a "Terminal too small" message.

## Keyboard keys

| Key | What it does |
| --- | --- |
| Tab / Shift+Tab | move focus between panels |
| 1 2 3 4 | go to cpu / mem / net / proc |
| Up / Down | select a process |
| PgUp / PgDn | move 10 rows |
| g / G | first / last process |
| / | filter processes (Enter keeps it, Esc clears it) |
| s | change sort (cpu, mem, pid, name) |
| r | reverse the sort |
| t | tree view |
| c | show or hide every cpu core |
| k | terminate selected process (then press y or n) |
| + / - | slower / faster refresh |
| p | change layout preset (all, proc, system) |
| Space | pause / resume |
| ? or m | help |
| q | quit |

## Resize

The layout is made again when you change the terminal size.
- below 110 columns the disks panel is hidden
- below 80 columns the cpu side info is hidden

## Project structure

```
src/
  index.tsx          starts the app
  api/               classes that collect the data
    BaseCollector.ts   parent class of all collectors
    CpuCollector.ts
    MemoryCollector.ts
    DiskCollector.ts
    NetworkCollector.ts
    ProcessCollector.ts
    SensorCollector.ts
    ProcessViewer.ts   sort, filter and tree for processes
    SystemMonitor.ts   runs all collectors every second
  auth/              AuthService (firebase sign up / log in / log out)
  components/        the panels and small ui parts
  pages/             App, AuthScreen, Dashboard (dashboard keyboard handling)
  hooks/             terminal size hook
  models/            types
  utils/             RingBuffer, number formatting, colors
```

The code uses classes (OOP). Every collector extends `BaseCollector`, and `SystemMonitor` uses all of them.

## Firebase login

When the app starts, you see a sign up screen. You must sign up or log in (with Firebase) before you can see the dashboard.

Setup (one time):
1. Go to the Firebase console and make a project.
2. Authentication -> Sign-in method -> turn on **Email/Password**.
3. Project settings -> add a Web app -> copy the config values.
4. Copy `.env.example` to `.env` and fill it:

```
FIREBASE_API_KEY=
FIREBASE_AUTH_DOMAIN=
FIREBASE_PROJECT_ID=
FIREBASE_APP_ID=
```

Do not upload `.env` to GitHub (it is in `.gitignore`).

Keys on the login screen:
- Tab: go to next field
- Enter: submit
- Ctrl+N: switch between sign up and log in
- Ctrl+C: exit

Press `l` inside the dashboard to log out. You have to log in again each time you start the app (I do not save the login).

## Known problems

- On Mac the cpu temperature is not given by the system, so it shows nothing there.
- GPU usage on Mac is read with the `ioreg` command. On other systems it is shown only if the system gives it.
- Thread count works on Mac and Linux. On Windows it shows `-`.
- Process list needs a refresh of 1 second, so numbers can look a bit jumpy.
