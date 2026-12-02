# ADT Pulse

Arm, disarm and monitor your ADT alarm and its sensors from Gladys, through the ADT Pulse cloud portal (United States and Canada).

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **ADT Pulse** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and enter the username and password of your ADT Pulse account, pick the portal (United States or Canada) and the refresh interval (60 s by default, 30 s minimum). Save, then use **Test the connection**: the integration tells how many sensors it found. ADT Pulse has no official API, so the integration reads the web portal; it can break if ADT changes it.

## Usage

Open the **Discovery** tab and add the devices: the **ADT alarm** (mode 1 = disarmed, 2 = armed home, 3 = armed away, which you can change) and one read-only device per sensor (door, window, motion, smoke).

## Scenes and dashboards

- Triggers: **Alarm mode changed**, **Alarm triggered**, **Sensor state changed** (filter by sensor and state). They fire on changes only, not on the first read after a start.
- Actions: **Set the alarm mode** (disarmed, home, away; outputs the resulting mode and a success flag) and **Refresh the alarm status**. Changing the mode from a scene fires no trigger, to avoid loops.
- Widget **Alarm**: current mode, open or active sensors, and Arm (away), Arm (home) and Disarm buttons. ADT refuses to arm while a sensor is open.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-adt-pulse/issues).
