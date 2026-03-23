# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Twinkle Tray is an Electron app for Windows that manages monitor brightness through DDC/CI and WMI. The app provides a system tray interface for adjusting brightness levels of multiple monitors, including external displays not natively supported by Windows.

## Development Commands

- `npm start` or `npm run dev` - Start development version with dev flag
- `npm run parcel` - Start Parcel bundler in development mode  
- `npm run parcel-build` - Build frontend assets with Parcel
- `npm run build` - Full production build (install deps + parcel + electron-builder)
- `npm run electron-build` - Build Electron app only (requires parcel-build first)
- `npm run test-wmibridge` - Test WMI bridge functionality
- `npm run rebuild-ddcci-dev` - Rebuild DDC/CI native module for development

## Architecture

### Core Structure
- **Main Process**: `src/electron.js` - Main Electron process handling system tray, windows, and IPC
- **Monitor Management**: `src/Monitors.js` - Child process for monitor detection and brightness control via DDC/CI, WMI, and Studio Display APIs
- **Frontend**: React components in `src/components/` bundled with Parcel

### Key Components
- `BrightnessPanel.jsx` - Main brightness control interface with sliders
- `DDCCISliders.jsx` - Extended DDC/CI controls for advanced monitor features
- `SettingsWindow.jsx` - Application settings and configuration
- `Slider.jsx` - Individual brightness slider component

### Native Modules
The project includes several custom native modules in `src/modules/`:
- `node-ddcci/` - DDC/CI communication for external monitors
- `wmi-bridge/` - Windows WMI interface for built-in displays  
- `acrylic/` - Windows Acrylic/transparency effects
- `setwindowpos/` - Window positioning utilities
- `node-active-window/` - Active window detection

### Monitor Detection Flow
1. `electron.js` forks `Monitors.js` as child process
2. `Monitors.js` uses multiple detection methods: Win32 DisplayConfig, WMI, DDC/CI, Studio Display
3. Results combined and sent back to main process via IPC
4. Main process updates React frontend with monitor data

### Build System
- Parcel 1.x for frontend bundling (React/Sass)
- electron-builder for packaging
- Custom build configurations for different distributions (portable, AppX, ARM64)

## Important Files
- `src/monitor-rules.json` - Monitor-specific VCP codes and brightness mappings
- `src/vcp-codes.js` - MCCS VCP code definitions for DDC/CI features
- `src/localization/` - Translation files for internationalization
- `src/Utils.js` - Shared utilities and helper functions

## Development Notes
- The app requires Windows and hardware DDC/CI support for external monitors
- Native modules require rebuild when switching Node versions
- Settings stored in `%APPDATA%/twinkle-tray/settings.json` (or portable mode config/)
- Debug logs written to `%APPDATA%/twinkle-tray/debug.log`