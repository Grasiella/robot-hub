# ✨ Robot Hub Frontend

Web dashboard for real-time monitoring and control of ROS-enabled robots.

## Technologies

* **React 19** - user interface
* **Vite 8** - bundler and development server
* **Tailwind CSS 4** - styling framework

## Features

| Section            | Description                                                                                                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Robot Selector** | Displays all registered robots. Click to select or deselect robots.                                                    |
| **Manual Control** | Directional control using either a D-Pad or an analog joystick. Sends `/cmd_vel` commands to robots through the backend API.                                                |
| **Algorithms**     | Executes autonomous behaviors on selected robots. Includes a dedicated **STOP** button for emergency interruption. |
| **Camera Feed**    | Displays a live video stream from the first selected robot through `web_video_server` (port 8080).                                                                          |
| **Status**         | Shows IP addresses and connection status for selected robots.                                                                                                               |

## Running the Frontend

```bash
npm install   # Node.js 20+
npm run dev
```

The development server will be available at:

```text
http://localhost:5173
```

API requests to `/api/*` are automatically proxied to the backend running at:

```text
http://localhost:8000
```

## Scripts

| Command           | Description                                                     |
| ----------------- | --------------------------------------------------------------- |
| `npm run dev`     | Starts the development server |

## Runtime Dependencies

* **Robot Hub Backend** (`localhost:8000`) - REST API responsible for robot management, session control, lease handling, and ROS command dispatching.
* **web_video_server** (`{robot_ip}:8080`) - ROS camera streaming server running on each robot. Video is accessed through:

```text
/stream?topic=/camera/image_color&type=ros_compressed
```
