# ADT Pulse

ADT-Alarmanlage und Sensoren in Gladys scharf oder unscharf schalten und überwachen, über das ADT-Pulse-Cloud-Portal (USA und Kanada).

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **ADT Pulse** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und geben Sie Benutzername und Passwort Ihres ADT-Pulse-Kontos ein, wählen Sie das Portal (USA oder Kanada) und das Aktualisierungsintervall (standardmäßig 60 s, mindestens 30 s). Speichern Sie und nutzen Sie **Verbindung testen**: Die Integration meldet, wie viele Sensoren sie gefunden hat. ADT Pulse hat keine offizielle API, die Integration liest das Webportal; sie kann ausfallen, wenn ADT es ändert.

## Verwendung

Öffnen Sie den Tab **Entdeckung** und fügen Sie die Geräte hinzu: die **ADT-Alarmanlage** (Modus 1 = unscharf, 2 = scharf zuhause, 3 = scharf abwesend, änderbar) und je ein schreibgeschütztes Gerät pro Sensor (Tür, Fenster, Bewegung, Rauch).

## Szenen und Dashboards

- Auslöser: **Alarmmodus geändert**, **Alarm ausgelöst**, **Sensorstatus geändert** (Filter nach Sensor und Status). Sie werden nur bei Änderungen ausgelöst, nicht beim ersten Lesen nach dem Start.
- Aktionen: **Alarmmodus setzen** (unscharf, zuhause, abwesend; liefert den resultierenden Modus und einen Erfolgswert) und **Alarmstatus aktualisieren**. Ein Moduswechsel aus einer Szene löst keinen Auslöser aus, um Schleifen zu vermeiden.
- Widget **Alarmanlage**: aktueller Modus, offene oder aktive Sensoren sowie Schaltflächen für Scharf (abwesend), Scharf (zuhause) und Unscharf. ADT verweigert das Scharfschalten bei offenem Sensor.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-adt-pulse/issues).
