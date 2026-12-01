# Homelab Print Server

A small Flask PDF upload frontend for CUPS, packaged with Docker Compose. Designed for a Canon TS3300 USB printer on a Debian Proxmox LXC. The web app is containerized; CUPS and USB access remain on the host.

## Rebuild CUPS (Debian 13, amd64)

Create a Debian LXC with a reserved LAN IP and enable start at boot. Attach the printer to Proxmox, run `lsusb` on the Proxmox host, and add the corresponding `/dev/bus/usb/BBB/DDD` device in CT > Resources > Add > Device Passthrough. Stop/start the CT. Device numbers can change; verify mapping after reboot or configure persistent mapping separately.

Inside the LXC as root:

```sh
apt update
apt install -y cups cups-client cups-ipp-utils usbutils wget
systemctl enable --now cups
cd /tmp
wget https://gdlp01.c-wss.com/gds/2/0100010482/01/cnijfilter2-5.90-1-deb.tar.gz
tar -xzf cnijfilter2-5.90-1-deb.tar.gz
apt install -y ./cnijfilter2-5.90-1-deb/packages/cnijfilter2_5.90-1_amd64.deb
systemctl restart cups
lpinfo -v
lpinfo -m | grep -i TS3300
```

Replace the example USB URI with the exact URI from `lpinfo -v`:

```sh
lpadmin -p Canon_TS3300 -E -v 'usb://Canon/TS3300%20series?serial=YOUR_SERIAL&interface=1' -m canonts3300.ppd -o printer-is-shared=true
lpadmin -d Canon_TS3300
cupsctl --share-printers
lpstat -t
lp -d Canon_TS3300 /usr/share/cups/data/testprint
```

## Deploy the website

Requires Docker Engine and Docker Compose v2 on Linux. For Docker inside an unprivileged Proxmox LXC, nesting/keyctl may be needed; alternatively run Docker in a separate Linux VM and point CUPS_SERVER to the print LXC IP. CUPS must allow requests from that VM. Do not expose CUPS publicly.

Clone your repository, enter its directory, and run:

```sh
cp .env.example .env
# If migrating from the original systemd website, stop it first:
# systemctl disable --now print-web
 docker compose up -d --build
 docker compose logs -f
```

Open `http://YOUR_DOCKER_HOST_IP:8080`. Host networking is intentional so the app can reach local CUPS. The old website must not occupy port 8080. No uploaded PDFs are stored permanently by the web app, though CUPS may retain spool data according to its configuration.

## Homepage

```yaml
- Utilities:
    - Print Server:
        icon: mdi-printer
        href: http://YOUR_DOCKER_HOST_IP:8080
        description: Upload and print PDFs
        siteMonitor: http://YOUR_DOCKER_HOST_IP:8080
```

## Security and limitations

Trusted LAN only: no authentication or CSRF protection. Restrict ports 8080 and 631 with firewall rules; never port-forward them. PDF signature checking is not full PDF validation. Colour and orientation options depend on the printer driver; inspect `lpoptions -p Canon_TS3300 -l` if needed. The Canon driver is downloaded from Canon rather than redistributed here. Docker deployment has not been tested against physical hardware. Persistent USB mapping is not automated.
