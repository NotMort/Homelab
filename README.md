# 🏠 Mort's Homelab

![Linux](https://img.shields.io/badge/Linux-FCC624?style=for-the-badge&logo=linux&logoColor=black)
![Proxmox](https://img.shields.io/badge/Proxmox-E57000?style=for-the-badge&logo=proxmox&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)

## 👋 About

Welcome to my homelab!

This repository contains self-hosted applications,
automation scripts, infrastructure configurations
and various projects that I build to solve everyday
problems while learning new technologies.

My homelab is a playground for software development,
Linux administration, networking, virtualization,
DevOps and infrastructure engineering.

Why buy another smart device when you can spend
an entire weekend building one yourself?

## 🚀 Projects

| Project | Description | Technologies |
|---|---|---|
| [Mort Media Hub](./mort-media-hub) | Self-hosted smart TV media center with a custom mobile remote | React, TypeScript, FastAPI, PWA |
| [Homelab Print Server](./homelab-print-server) | Browser-based PDF printing for a network-connected print server | Python, Flask, CUPS, Docker |

## 📺 Mort Media Hub

A self-hosted alternative to a smart TV media box,
running inside a Debian virtual machine with
physical GPU passthrough.

### Features

- YouTube and Jellyfin integration
- Physical HDMI video and audio output
- Installable mobile application (PWA)
- Wireless touchpad and mouse control
- Tap-to-click and two-finger scrolling
- Remote keyboard input
- Playback and volume controls
- Fullscreen controls
- Remote desktop access through noVNC
- Private remote access through Tailscale
- Automatic startup using systemd

[Project documentation](./mort-media-hub/README.md)

## 🖨️ Homelab Print Server

A self-hosted printing solution that allows
devices on my home network to upload and print
PDF documents through a web browser.

### Features

- Browser-based PDF upload
- CUPS printing backend
- Canon TS3300 printer support
- Docker Compose deployment
- Proxmox LXC integration
- Configurable printing options

[Project documentation](./homelab-print-server/README.md)

## 🖥️ Homelab Infrastructure

My infrastructure consists of a Proxmox
virtualization server and a separate Kubernetes
cluster built from repurposed computers.

### Virtualization and operating systems

- Proxmox VE
- Debian
- Ubuntu Server
- LXC containers
- Virtual machines
- GPU passthrough
- USB device passthrough

### Containers and orchestration

- Docker
- Docker Compose
- Kubernetes (K3s)
- Argo CD
- GitOps

### Networking and remote access

- Tailscale
- SSH
- RustDesk
- noVNC
- Local network services

### Monitoring and automation

- Grafana
- Prometheus
- Uptime Kuma
- Homepage
- n8n

### Self-hosted services

| Service | Purpose |
|---|---|
| Jellyfin | Media streaming |
| Immich | Photo and video management |
| Syncthing | File synchronization |
| RustDesk | Remote desktop |
| Crafty Controller | Minecraft server management |
| Homepage | Central service dashboard |
| Uptime Kuma | Service availability monitoring |
| n8n | Workflow automation |
| RustFS | Object storage |
| Grafana | Infrastructure dashboards |
| Prometheus | Metrics collection |
| Argo CD | GitOps deployments |

## 🏗️ Architecture

```mermaid
flowchart TD
    USER[Desktop / Phone / Laptop]
    NETWORK[Home Network]
    TS[Tailscale]

    USER --> NETWORK
    USER --> TS
    TS --> NETWORK

    NETWORK --> PVE[Proxmox Server]
    NETWORK --> K3S[K3s Cluster]

    PVE --> MEDIA[Mort Media Hub]
    PVE --> PRINT[Print Server]
    PVE --> JELLY[Jellyfin]
    PVE --> IMMICH[Immich]
    PVE --> OTHER[Other LXC and VM Services]

    MEDIA --> TV[Television]
    PRINT --> PRINTER[USB Printer]

    K3S --> ARGO[Argo CD]
    K3S --> MON[Grafana and Prometheus]
    K3S --> N8N[n8n]
    K3S --> STORAGE[RustFS]
```

## ☸️ Kubernetes Cluster

My Kubernetes infrastructure is maintained
in a separate GitOps repository.

[Homelab Kubernetes Repository](https://github.com/NotMort/homelab-kubernetes)

## 🎯 Project Goals

- Learn by building real-world applications
- Improve backend and frontend development skills
- Explore infrastructure engineering and DevOps
- Automate repetitive everyday tasks
- Reduce reliance on external cloud services
- Repurpose old hardware
- Document projects so they can be rebuilt

## 🔒 Security

These projects are designed primarily for
personal use within a trusted home network.

Remote access is provided through private
networking solutions such as Tailscale.

Individual projects have their own security
requirements and documented limitations.

Passwords, private keys, authentication tokens
and personal configuration files should never
be committed to this repository.

## 🗺️ Roadmap

- [x] Proxmox virtualization server
- [x] Self-hosted print server
- [x] Kubernetes cluster
- [x] GitOps deployments
- [x] Infrastructure monitoring
- [x] Self-hosted media center
- [x] Mobile remote control application
- [ ] Automated infrastructure backups
- [ ] Centralized configuration management
- [ ] Automated application installation
- [ ] Expanded CI/CD pipelines
- [ ] Additional homelab automation

## 👨‍💻 Author

**Martin Gruber (NotMort)**

Software developer, homelab enthusiast and
professional repurposer of old computers.

[GitHub Profile](https://github.com/NotMort)

---

Built with old hardware, open-source software,
coffee and questionable amounts of free time.
