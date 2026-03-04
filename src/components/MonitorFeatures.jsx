import React, { useState, useEffect } from "react"
import { useObject } from "../hooks/useObject"
import { SettingsOption, SettingsChild } from "./SettingsOption";
import Slider from "./Slider"
import VCP from "../vcp-codes"
const ignoreCodes = ["0x10", "0x12", "0x13", "0x62", "0xD6", "0x60"]

const deleteIcon = (<span className="icon" dangerouslySetInnerHTML={{ __html: "&#xE74D;" }}></span>)

export default function MonitorFeatures(props) {
    const { monitor, name, monitorFeatures, T, onChange } = props

    // Get monitor groups from settings
    const monitorGroups = window.settings?.monitorGroups || {}

    // Find which group this monitor belongs to
    const findMonitorGroup = (hwid1) => {
        for (const [groupId, groupMembers] of Object.entries(monitorGroups)) {
            if (groupMembers.includes(hwid1)) {
                return { groupId, members: groupMembers }
            }
        }
        return null
    }

    const currentGroup = findMonitorGroup(monitor.hwid?.[1])
    const settingsKey = currentGroup ? currentGroup.groupId : monitor.hwid?.[1]
    const isInGroup = currentGroup !== null
    const groupMembers = currentGroup ? currentGroup.members : [monitor.hwid?.[1]]

    // Debug: Log hardware IDs and group information
    console.log(`Monitor: ${monitor.name}`, {
        hwid: monitor.hwid,
        hwid1: monitor.hwid?.[1],
        settingsKey: settingsKey,
        isInGroup: isInGroup,
        currentGroup: currentGroup,
        monitorGroups: monitorGroups
    })

    let extraHTML = []

    const inputsData = {
        1: "VGA-1",
        2: "VGA-2",
        3: "DVI-1",
        4: "DVI-2",
        5: "Composite video 1",
        6: "Composite video 2",
        7: "S-Video-1",
        8: "S-Video-2",
        9: "Tuner-1",
        10: "Tuner-2",
        11: "Tuner-3",
        12: "Component video (YPrPb/YCrCb) 1",
        13: "Component video (YPrPb/YCrCb) 2",
        14: "Component video (YPrPb/YCrCb) 3",
        15: "DisplayPort-1",
        16: "DisplayPort-2",
        17: "HDMI-1",
        18: "HDMI-2"
    }

    if (monitor.ddcciSupported && Object.keys(monitor.features || {}).length > 0) {

        // Brightness (with VCP Code Selection in expanded section)
        if (monitor.features["0x10"]) {
            const currentBrightnessVCP = window.settings?.userDDCBrightnessVCPs?.[monitor?.hwid?.[1]] || ""

            extraHTML.push(
                <SettingsOption className="monitor-feature-item" key="brightness" icon="e706" title={T.t("PANEL_LABEL_BRIGHTNESS")} expandable={true}>
                    <SettingsChild>
                        <BrightnessFeatureSettings hwid={monitor?.hwid?.[1]} currentBrightnessVCP={currentBrightnessVCP} T={T} />
                    </SettingsChild>
                </SettingsOption>
            )
        }

        // Contrast
        if (monitor.features["0x12"]) {
            const vcp = "0x12"
            const settings = window.settings?.monitorFeaturesSettings?.[settingsKey]?.[vcp]
            const enabled = monitorFeatures?.["0x12"];
            extraHTML.push(
                <SettingsOption className="monitor-feature-item" key={vcp} icon="E793" title={T.t("PANEL_LABEL_CONTRAST")} expandable={true} input={
                    <div className="inputToggle-generic"><input onChange={() => {props?.toggleFeature(settingsKey, vcp)}} checked={(enabled ? true : false)} data-checked={(enabled ? true : false)} type="checkbox" /></div>
                }>
                    <SettingsChild>
                        <MonitorFeaturesSettings onChange={onChange} key={vcp + "_settings"} enabled={enabled} settings={settings} hwid={settingsKey} T={T} vcp={vcp} />
                    </SettingsChild>
                </SettingsOption>
            )
        }

        // Volume
        if (monitor.features["0x62"]) {
            const vcp = "0x62"
            const settings = window.settings?.monitorFeaturesSettings?.[settingsKey]?.[vcp]
            const enabled = monitorFeatures?.["0x62"];
            extraHTML.push(
                <SettingsOption className="monitor-feature-item" key={vcp} icon="E767" title={T.t("PANEL_LABEL_VOLUME")} expandable={true} input={
                    <div className="inputToggle-generic"><input onChange={() => {props?.toggleFeature(settingsKey, vcp)}} checked={(enabled ? true : false)} data-checked={(enabled ? true : false)} type="checkbox" /></div>
                }>
                    <SettingsChild>
                        <MonitorFeaturesSettings onChange={onChange} key={vcp + "_settings"} enabled={enabled} settings={settings} hwid={settingsKey} T={T} vcp={vcp} />
                    </SettingsChild>
                </SettingsOption>
            )
        }

        // Input
        if (monitor.features["0x60"] && Array.isArray(monitor.features["0x60"]) && monitor.features["0x60"][1]) {
            const vcp = "0x60"
            const settings = window.settings?.monitorFeaturesSettings?.[monitor?.hwid[1]]?.[vcp]
            const enabled = monitorFeatures?.["0x60"];
            extraHTML.push(
                <SettingsOption className="monitor-feature-item" key={vcp} icon="e839" title={`${T.t("PANEL_LABEL_INPUTS")} ⚠️`} expandable={true} input={
                    <div className="inputToggle-generic"><input onChange={() => { props?.toggleFeature(monitor.hwid[1], vcp) }} checked={(enabled ? true : false)} data-checked={(enabled ? true : false)} type="checkbox" /></div>
                }>
                    <SettingsChild description={
                        <>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                                {(Array.isArray(monitor.features["0x60"][1]) ? monitor.features["0x60"][1] : [])?.map(e =>
                                    <div key={e + monitor.id} className="button" style={{ color: monitor.features[vcp] === e ? "red" : '' }} disabled={monitor.features[vcp] === e}>{inputsData[e]}</div>
                                )}
                            </div>
                            <div style={{ marginTop: "10px" }}>
                                ⚠️ {T.t("GENERIC_DDC_WARNING")}
                            </div>
                        </>
                    }>
                    </SettingsChild>
                </SettingsOption>
            )
        }

        // Power State
        if (monitor.features["0xD6"]) {
            const vcp = "0xD6"
            const enabled = monitorFeatures?.["0xD6"];
            extraHTML.push(
                <SettingsOption className="monitor-feature-item" key={vcp} icon="E7E8" title={`${T.t("PANEL_LABEL_OFF_ON")} ⚠️`} expandable={true} input={
                    <div className="inputToggle-generic"><input onChange={() => {props?.toggleFeature(settingsKey, vcp)}} checked={(enabled ? true : false)} data-checked={(enabled ? true : false)} type="checkbox" /></div>
                }>
                    <SettingsChild description={`⚠️ ${T.t("GENERIC_DDC_WARNING")}`} />
                </SettingsOption>
            )
        }

        const deleteFeature = vcp => {
            if(monitorFeatures[vcp] != undefined) {
                delete window.settings?.monitorFeatures[settingsKey][vcp]
            }
            if(window.settings?.monitorFeaturesSettings?.[settingsKey]?.[vcp] !== undefined) {
                delete window.settings?.monitorFeaturesSettings?.[settingsKey]?.[vcp]
            }
            window.sendSettings({ monitorFeatures: window.settings?.monitorFeatures, monitorFeaturesSettings: window.settings?.monitorFeaturesSettings })
        }

        // Custom Features
        for(const vcp in monitorFeatures) {
            if(ignoreCodes.indexOf(vcp) === -1 && monitorFeatures[vcp] !== undefined) {
                const settings = window.settings?.monitorFeaturesSettings?.[settingsKey]?.[vcp]
                const enabled = monitorFeatures?.[vcp];

                // Determine the display name - prioritize custom name, then custom text, then VCP code name
                let name = "Custom Feature"
                if (settings?.customName?.length) {
                    name = settings.customName
                } else if (settings?.iconType === "text" && settings?.iconText?.length) {
                    name = settings.iconText
                } else {
                    // Try to get a friendly name for the VCP code
                    const vcpName = findVCPCodeName(vcp)
                    if (vcpName) {
                        name = vcpName.split('_').map(word =>
                            word.charAt(0) + word.slice(1).toLowerCase()
                        ).join(' ')
                    }
                }

                const icon = (settings?.iconType === "windows" && settings?.icon ? settings.icon : "E9E9")
                extraHTML.push(
                    <SettingsOption className="monitor-feature-item" key={vcp} icon={icon} title={`${name} (${vcp})`} expandable={true} input={
                        <div className="input-row"><div style={{cursor: "pointer"}} onClick={() => deleteFeature(vcp)}>{deleteIcon}</div><div className="inputToggle-generic"><input onChange={() => {props?.toggleFeature(settingsKey, vcp)}} checked={(enabled ? true : false)} data-checked={(enabled ? true : false)} type="checkbox" /></div></div>
                    }>
                        <SettingsChild>
                            <MonitorFeaturesSettings onChange={onChange} key={vcp + "_settings"} enabled={enabled} settings={settings} hwid={settingsKey} T={T} vcp={vcp} />
                        </SettingsChild>
                    </SettingsOption>
                )
            }
        }

        // VCP code list
        if (monitor.vcpCodes && typeof monitor.vcpCodes === 'object' && Object.values(monitor.vcpCodes).length) {
            const list = []
            for (const code in monitor.vcpCodes) {
                list.push(
                    <div className="vcp-code" key={code}><b>{code}</b>: {findVCPCodeName(code) || "???"}
                        {
                            monitor.vcpCodes[code].length
                                ? <div className="supported-values">{T.t("SETTINGS_FEATURES_VCP_EXPECTED")}: {monitor.vcpCodes[code].toString()}</div>
                                : ""
                        }
                    </div>
                )
            }
            if (list) {
                extraHTML.push(
                    <SettingsOption className="monitor-feature-item" key={"vcp-codes"} description={T.t("SETTINGS_FEATURES_VCP_LIST_TITLE")} expandable={true} forceExpandable={true}>
                        <SettingsChild>
                            <div className="detected-vcp-codes">
                                <div className="vcp-code">⚠️ {T.t("SETTINGS_FEATURES_VCP_LIST_DESC")}<br /><br /></div>
                                {list}
                            </div>
                        </SettingsChild>
                    </SettingsOption>
                )
            }
        }

        extraHTML.push(
            <div className="input-row" key="add">
                <p><a onClick={() => { props.onAddFeature() }} className="button">+ {T.t("SETTINGS_FEATURES_ADD")}</a></p>
            </div>
        )

        // Monitor Linking UI
        extraHTML.push(
            <MonitorLinkingSettings
                key="monitor-linking"
                monitor={monitor}
                settingsKey={settingsKey}
                isInGroup={isInGroup}
                groupMembers={groupMembers}
                currentGroup={currentGroup}
                T={T}
            />
        )

        // Add sync button for groups
        if (isInGroup && groupMembers.length > 1) {
            extraHTML.push(
                <div className="input-row" key="sync-group">
                    <p><a onClick={() => {
                        console.log('Syncing monitor group settings...')
                        window.ipc.send('sync-monitor-groups')
                    }} className="button">🔄 Sync Group Settings</a></p>
                    <p style={{fontSize: '12px', opacity: 0.7}}>
                        Copy settings from {groupMembers[0]} to all linked monitors
                    </p>
                </div>
            )
        }


    } else {
        extraHTML.push(<p key="none">{T.t("SETTINGS_FEATURES_UNSUPPORTED")}</p>)
    }

    return (
        <div key={monitor.key}>
            <br />
            <div className="sectionSubtitle"><div className="icon">&#xE7F4;</div><div>{monitor.name}</div></div>
            {extraHTML}
        </div>
    )
}

function MonitorFeaturesSettings(props) {
    const { enabled, settings, hwid, vcp, onChange, T } = props
    //if(!enabled) return (<></>);

    const [settingsObj, updateSettings] = useObject(Object.assign({
        icon: "e897",
        iconType: "windows",
        iconText: "",
        iconPath: "",
        min: 0,
        max: 100,
        maxVisual: 100,
        linked: false,
        controlType: "slider",
        customName: "",
        buttonModes: [
            { value: 0, label: "Mode 1", icon: "" },
            { value: 1, label: "Mode 2", icon: "" },
            { value: 2, label: "Mode 3", icon: "" }
        ],
        pbpModes: [
            { value: 0, label: "Off", icon: "e7e8" },
            { value: 17, label: "50/50", icon: "e7f4" },
            { value: 18, label: "80/20", icon: "e7f4" },
            { value: 19, label: "75/25", icon: "e7f4" }
        ]
    }, settings))

    const onChangeHandler = (settingName, value) => {
        try {
            updateSettings({ [settingName]: value })
            if (!window.settings.monitorFeaturesSettings[hwid]) {
                window.settings.monitorFeaturesSettings[hwid] = {}
            }
            if (!window.settings.monitorFeaturesSettings[hwid][vcp]) {
                window.settings.monitorFeaturesSettings[hwid][vcp] = {}
            }
            window.settings.monitorFeaturesSettings[hwid][vcp][settingName] = value
            window.sendSettings({ monitorFeaturesSettings: window.settings.monitorFeaturesSettings })
            if(onChange) onChange(settingName, value);
        } catch(e) {
            console.log(e)
        }
    }

    const iconType = (
        <div className="field">
            <label>{T.t("GENERIC_SLIDER_INDICATOR_TYPE")}</label>
            <select value={settingsObj.iconType} onChange={e => onChangeHandler("iconType", e.target.value)} style={{ flex: "0.65" }}>
                <option value="windows">{T.t("GENERIC_ICON")}</option>
                <option value="text">{T.t("GENERIC_TEXT")}</option>
            </select>
        </div>
    )

    const icon = (
        <div className="field">
            <label>{T.t("GENERIC_SLIDER_ICON")}</label>
            <select style={{ fontFamily: `"Segoe Fluent Icons", "Segoe MDL2 Assets"` }} value={settingsObj.icon} onChange={e => onChangeHandler("icon", e.target.value)}>
                <WindowsIconsOptions />
            </select>
        </div>
    )

    const iconText = (
        <div className="field">
            <label>{T.t("GENERIC_SLIDER_TEXT")}</label>
            <input type="text" value={settingsObj.iconText} onChange={e => onChangeHandler("iconText", e.target.value)} placeholder={T.t("GENERIC_SLIDER_NAME")} />
        </div>
    )

    const customNameField = (
        <div className="field">
            <label>Feature Name</label>
            <input
                type="text"
                value={settingsObj.customName}
                onChange={e => onChangeHandler("customName", e.target.value)}
                placeholder={"Enter custom name for this feature"}
            />
            <div style={{fontSize: "12px", opacity: "0.7", marginTop: "5px"}}>
                Custom name shown in DDC/CI Features list
            </div>
        </div>
    )

    const controlTypeSelector = (
        <div className="field">
            <label>Control Type</label>
            <select value={settingsObj.controlType} onChange={e => onChangeHandler("controlType", e.target.value)} style={{flex: "0.65"}}>
                <option value="slider">Slider</option>
                <option value="buttons">Buttons</option>
            </select>
        </div>
    )

    const buttonModeEditor = settingsObj.controlType === "buttons" ? (
        <div className="button-modes-editor">
            <label>Button Modes</label>
            <div className="button-modes-list">
                {/* Use PBP modes for 0xDC, otherwise use generic button modes */}
                {((vcp === "0xdc" || vcp === "0xDC") ? settingsObj.pbpModes : settingsObj.buttonModes).map((mode, index) => (
                    <div key={index} className="input-row" style={{marginTop: "5px"}}>
                        <input
                            type="number"
                            value={mode.value}
                            onChange={e => {
                                const modeType = (vcp === "0xdc" || vcp === "0xDC") ? "pbpModes" : "buttonModes"
                                const newModes = [...settingsObj[modeType]]
                                newModes[index].value = parseInt(e.target.value) || 0
                                onChangeHandler(modeType, newModes)
                            }}
                            style={{width: "60px", marginRight: "10px"}}
                            placeholder="Value"
                        />
                        <input
                            type="text"
                            value={mode.label}
                            onChange={e => {
                                const modeType = (vcp === "0xdc" || vcp === "0xDC") ? "pbpModes" : "buttonModes"
                                const newModes = [...settingsObj[modeType]]
                                newModes[index].label = e.target.value
                                onChangeHandler(modeType, newModes)
                            }}
                            placeholder="Label"
                        />
                        <select
                            style={{fontFamily: `"Segoe Fluent Icons", "Segoe MDL2 Assets"`, marginLeft: "10px", width: "80px"}}
                            value={mode.icon || ""}
                            onChange={e => {
                                const modeType = (vcp === "0xdc" || vcp === "0xDC") ? "pbpModes" : "buttonModes"
                                const newModes = [...settingsObj[modeType]]
                                newModes[index].icon = e.target.value
                                onChangeHandler(modeType, newModes)
                            }}
                            title="Button Icon"
                        >
                            <option value="">No Icon</option>
                            <WindowsIconsOptions />
                        </select>
                        <button
                            onClick={() => {
                                const modeType = (vcp === "0xdc" || vcp === "0xDC") ? "pbpModes" : "buttonModes"
                                const newModes = settingsObj[modeType].filter((_, i) => i !== index)
                                onChangeHandler(modeType, newModes)
                            }}
                            style={{marginLeft: "10px"}}
                        >
                            Remove
                        </button>
                    </div>
                ))}
                <button
                    onClick={() => {
                        const modeType = (vcp === "0xdc" || vcp === "0xDC") ? "pbpModes" : "buttonModes"
                        const newModes = [...settingsObj[modeType], { value: 0, label: "", icon: "" }]
                        onChangeHandler(modeType, newModes)
                    }}
                    style={{marginTop: "10px"}}
                >
                    Add Mode
                </button>
            </div>
        </div>
    ) : null

    const iconSettings = (
        <div className="input-row">
            {iconType}
            {settingsObj.iconType === "windows" ? icon : null}
            {settingsObj.iconType === "text" ? iconText : null}
        </div>
    )

    return (
        <div className="feature-toggle-settings">
            { ignoreCodes.indexOf(vcp) === -1 ? (
                <>
                    { customNameField }
                    <div className="input-row">
                        { controlTypeSelector }
                    </div>
                    { iconSettings }
                    { buttonModeEditor }
                </>
            ) : null }
            { settingsObj.controlType === "slider" ? (
                <>
                    <div className="input-row">
                        <Slider min={0} max={100} name={T.t("GENERIC_MINIMUM")} onChange={value => onChangeHandler("min", value)} level={settingsObj.min} scrolling={false} height={"short"} icon={false} />
                        <Slider min={0} max={100} name={T.t("GENERIC_MAXIMUM")} onChange={value => onChangeHandler("max", value)} level={settingsObj.max} scrolling={false} height={"short"} icon={false} />
                    </div>
                    <div className="input-row">
                        <div className="feature-toggle-row">
                            <input onChange={e => onChangeHandler("linked", e.target.checked)} checked={(settingsObj.linked ? true : false)} data-checked={(settingsObj.linked ? true : false)} type="checkbox" />
                            <div className="feature-toggle-label"><span>{T.t("SETTINGS_FEATURES_LINKED_TO_BRIGHTNESS")}</span></div>
                        </div>
                    </div>
                    <div style={{display: (settingsObj.linked ? "block" : "none")}}>
                        <br />
                        <Slider min={0} max={100} name={T.t("SETTINGS_FEATURES_STOP_ON_BRIGHTNESS")} onChange={value => onChangeHandler("maxVisual", value)} level={settingsObj.maxVisual ?? 100} scrolling={false} height={"short"} icon={false} />
                    </div>
                </>
            ) : null }
        </div>
    )
}

/**
 * Component for setting a custom VCP code for brightness control.
 *
 * This component allows the user to specify a custom VCP (Virtual Control Panel) code
 * for controlling monitor brightness. The expected format for VCP codes is a hexadecimal
 * string (e.g., "0x10", "0x6B"). The setting is persisted in the application's settings
 * under `userDDCBrightnessVCPs` and applied immediately via `window.sendSettings`.
 *
 * @param {Object} props - Component props
 * @param {string} props.hwid - Hardware ID of the monitor
 * @param {string} props.currentBrightnessVCP - Current custom VCP code (hex string like "0x10")
 * @param {Object} props.T - Translation object
 */
function BrightnessFeatureSettings(props) {
    const { hwid, currentBrightnessVCP, T } = props

    const [vcpInput, setVcpInput] = useState(currentBrightnessVCP)

    // Sync input value when settings change externally
    useEffect(() => {
        setVcpInput(currentBrightnessVCP)
    }, [currentBrightnessVCP])

    const handleVCPChange = (e) => {
        const value = e.target.value.trim()
        setVcpInput(value)

        const newUserVCPs = Object.assign({}, window.settings?.userDDCBrightnessVCPs || {})
        if (value === "") {
            delete newUserVCPs[hwid]
        } else {
            // Validate the input is a valid hex VCP code (0x00-0xFF)
            const parsed = parseInt(value, 16)
            if (isNaN(parsed) || parsed < 0 || parsed > 0xFF) {
                // Invalid input - don't save, just update the input field
                return
            }
            newUserVCPs[hwid] = value
        }
        window.sendSettings({ userDDCBrightnessVCPs: newUserVCPs })
    }

    return (
        <div className="feature-toggle-settings">
            <p className="description" style={{ marginBottom: "12px", opacity: 0.8, fontSize: "12px" }}>
                {T.t("SETTINGS_FEATURES_BRIGHTNESS_VCP_INFO")}
            </p>
            <div className="input-row">
                <div className="field" style={{ flex: 1 }}>
                    <label>{T.t("SETTINGS_FEATURES_ADD_VCP")}</label>
                    <input type="text" value={vcpInput} onChange={handleVCPChange} placeholder="0x10" style={{ maxWidth: "120px" }} />
                </div>
            </div>
            <p className="description" style={{ marginTop: "8px", opacity: 0.7, fontSize: "12px" }}>
                {T.t("SETTINGS_FEATURES_BRIGHTNESS_VCP_DESC")}
            </p>
        </div>
    )
}

const windowsIcons = [
    "e897",
    "e706",
    "e70c",
    "e71d",
    "e727",
    "e733",
    "e734",
    "e73a",
    "e772",
    "e767",
    "e760",
    "e761",
    "e781",
    "e783",
    "e793",
    "e794",
    "e7a1",
    "e7b3",
    "e7e8",
    "e7f4",
    "e7f7",
    "e82f",
    "e836",
    "ea61",
    "ea80",
    "eb67",
    "ebaa",
    "edb1",
    "edb5",
    "f08c",
    "f093",
    "f094",
    "f095",
    "f096",
    "f0ce",
    "f1db",
    "f1e8",
    "f4a5",
    "f736",
    "f78b",
    "f785",
    "f78d",
    "f0b2",
    "e8be",
    "e88e",
    "e839",
    "e7fc",
    "e78b",
    "e713",
    "eb9f",
    "ed39",
    "ed3a"
]

function WindowsIconsOptions(props) {
    return windowsIcons.map(icon => {
        return (<option style={{ fontFamily: `"Segoe Fluent Icons", "Segoe MDL2 Assets"`, fontSize: "18px" }} key={icon} value={icon} dangerouslySetInnerHTML={{ __html: `&#x${icon};` }}></option>)
    })
}

function MonitorLinkingSettings(props) {
    const { monitor, settingsKey, isInGroup, groupMembers, currentGroup, T } = props
    const [selectedAddTarget, setSelectedAddTarget] = useState("")
    const [showAddUI, setShowAddUI] = useState(false)
    const [manualEntry, setManualEntry] = useState("")

    const currentHwid = monitor.hwid?.[1]

    // Get available monitor IDs from various sources
    const getAvailableMonitorIds = () => {
        const monitorIds = new Set()

        // Add IDs from existing monitor features settings
        if (window.settings?.monitorFeaturesSettings) {
            Object.keys(window.settings.monitorFeaturesSettings).forEach(id => {
                if (!groupMembers.includes(id)) monitorIds.add(id)
            })
        }

        // Add IDs from existing monitor features
        if (window.settings?.monitorFeatures) {
            Object.keys(window.settings.monitorFeatures).forEach(id => {
                if (!groupMembers.includes(id)) monitorIds.add(id)
            })
        }

        // Add IDs from current session monitors (if available)
        if (window.lastMonitorRefresh?.monitors) {
            window.lastMonitorRefresh.monitors.forEach(mon => {
                const id = mon.hwid?.[1]
                if (id && !groupMembers.includes(id)) monitorIds.add(id)
            })
        }

        return Array.from(monitorIds).sort()
    }

    const availableIds = getAvailableMonitorIds()

    const createGroup = () => {
        const targetId = selectedAddTarget === "manual" ? manualEntry.trim() : selectedAddTarget
        if (!targetId) return

        if (!window.settings.monitorGroups) {
            window.settings.monitorGroups = {}
        }

        // Create new group with current monitor as the group ID
        const groupId = currentHwid
        window.settings.monitorGroups[groupId] = [currentHwid, targetId]

        window.sendSettings({ monitorGroups: window.settings.monitorGroups })
        setSelectedAddTarget("")
        setManualEntry("")
        setShowAddUI(false)

        // Force refresh to show updated group
        window.location.reload()
    }

    const addToGroup = () => {
        const targetId = selectedAddTarget === "manual" ? manualEntry.trim() : selectedAddTarget
        if (!targetId || !currentGroup) return

        // Add to existing group
        const updatedMembers = [...groupMembers, targetId]
        window.settings.monitorGroups[currentGroup.groupId] = updatedMembers

        window.sendSettings({ monitorGroups: window.settings.monitorGroups })
        setSelectedAddTarget("")
        setManualEntry("")
        setShowAddUI(false)

        // Force refresh
        window.location.reload()
    }

    const removeFromGroup = (hwidToRemove) => {
        if (!currentGroup) return

        const updatedMembers = groupMembers.filter(id => id !== hwidToRemove)

        if (updatedMembers.length <= 1) {
            // Delete the group if only one member left
            delete window.settings.monitorGroups[currentGroup.groupId]
        } else {
            window.settings.monitorGroups[currentGroup.groupId] = updatedMembers
        }

        window.sendSettings({ monitorGroups: window.settings.monitorGroups })
        window.location.reload()
    }

    return (
        <SettingsOption
            className="monitor-linking-settings"
            icon="E71B"
            title="Monitor ID Linking"
            expandable={true}
        >
            <SettingsChild>
                <div className="monitor-linking-content">
                    <p style={{fontSize: "13px", opacity: "0.8", marginBottom: "15px"}}>
                        Create groups of monitors that share the same DDC/CI settings. All monitors
                        in a group will use the same button configurations, control types, and feature settings.
                    </p>

                    <div className="field">
                        <label>Current Hardware ID</label>
                        <div style={{fontFamily: "monospace", padding: "8px", background: "var(--tray-border)", borderRadius: "4px"}}>
                            {currentHwid}
                        </div>
                    </div>

                    {isInGroup ? (
                        <>
                            <div className="field">
                                <label>Settings Group Members</label>
                                <div style={{fontSize: "13px", opacity: "0.8", marginBottom: "8px"}}>
                                    All monitors in this group share the same settings:
                                </div>
                                {groupMembers.map(hwid => (
                                    <div key={hwid} style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        fontFamily: "monospace",
                                        padding: "6px 10px",
                                        background: hwid === currentHwid ? "var(--system-accent-color)" : "var(--tray-border)",
                                        color: hwid === currentHwid ? "white" : "inherit",
                                        borderRadius: "4px",
                                        marginBottom: "4px",
                                        fontSize: "12px"
                                    }}>
                                        <span>
                                            {hwid} {hwid === currentHwid ? "(current)" : ""}
                                        </span>
                                        {groupMembers.length > 2 && hwid !== currentHwid && (
                                            <button
                                                onClick={() => removeFromGroup(hwid)}
                                                style={{padding: "2px 6px", fontSize: "11px"}}
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {!showAddUI ? (
                                <button onClick={() => setShowAddUI(true)} className="button">
                                    + Add Monitor to Group
                                </button>
                            ) : (
                                <div>
                                    <div className="field">
                                        <label>Add Monitor to Group</label>
                                        {availableIds.length > 0 ? (
                                            <select
                                                value={selectedAddTarget}
                                                onChange={e => setSelectedAddTarget(e.target.value)}
                                                style={{width: "100%"}}
                                            >
                                                <option value="">-- Select a monitor to add --</option>
                                                {availableIds.map(id => (
                                                    <option key={id} value={id}>
                                                        {id} {window.settings?.monitorFeaturesSettings?.[id] ? "(has settings)" : "(detected)"}
                                                    </option>
                                                ))}
                                                <option value="manual">-- Enter hardware ID manually --</option>
                                            </select>
                                        ) : (
                                            <div>
                                                <p style={{fontSize: "13px", opacity: "0.8", marginBottom: "10px"}}>
                                                    No other monitors detected. You can enter a hardware ID manually.
                                                </p>
                                                <select
                                                    value="manual"
                                                    onChange={e => setSelectedAddTarget(e.target.value)}
                                                    style={{width: "100%"}}
                                                >
                                                    <option value="manual">Enter hardware ID manually</option>
                                                </select>
                                            </div>
                                        )}
                                    </div>

                                    {selectedAddTarget === "manual" && (
                                        <div className="field" style={{marginTop: "10px"}}>
                                            <label>Hardware ID</label>
                                            <input
                                                type="text"
                                                value={manualEntry}
                                                onChange={e => setManualEntry(e.target.value)}
                                                placeholder="Enter hardware ID (e.g., DEL4316)"
                                                style={{width: "100%"}}
                                            />
                                        </div>
                                    )}

                                    <div style={{display: "flex", gap: "10px", marginTop: "15px"}}>
                                        <button
                                            onClick={addToGroup}
                                            disabled={!selectedAddTarget || (selectedAddTarget === "manual" && !manualEntry.trim())}
                                        >
                                            Add to Group
                                        </button>
                                        <button onClick={() => {
                                            setShowAddUI(false)
                                            setSelectedAddTarget("")
                                            setManualEntry("")
                                        }}>
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <>
                            {!showAddUI ? (
                                <button onClick={() => setShowAddUI(true)} className="button">
                                    + Create Settings Group
                                </button>
                            ) : (
                                <div>
                                    <div className="field">
                                        <label>Create Group with Monitor</label>
                                        {availableIds.length > 0 ? (
                                            <select
                                                value={selectedAddTarget}
                                                onChange={e => setSelectedAddTarget(e.target.value)}
                                                style={{width: "100%"}}
                                            >
                                                <option value="">-- Select a monitor to group with --</option>
                                                {availableIds.map(id => (
                                                    <option key={id} value={id}>
                                                        {id} {window.settings?.monitorFeaturesSettings?.[id] ? "(has settings)" : "(detected)"}
                                                    </option>
                                                ))}
                                                <option value="manual">-- Enter hardware ID manually --</option>
                                            </select>
                                        ) : (
                                            <div>
                                                <p style={{fontSize: "13px", opacity: "0.8", marginBottom: "10px"}}>
                                                    No other monitors detected. You can enter a hardware ID manually.
                                                </p>
                                                <select
                                                    value="manual"
                                                    onChange={e => setSelectedAddTarget(e.target.value)}
                                                    style={{width: "100%"}}
                                                >
                                                    <option value="manual">Enter hardware ID manually</option>
                                                </select>
                                            </div>
                                        )}
                                    </div>

                                    {selectedAddTarget === "manual" && (
                                        <div className="field" style={{marginTop: "10px"}}>
                                            <label>Hardware ID</label>
                                            <input
                                                type="text"
                                                value={manualEntry}
                                                onChange={e => setManualEntry(e.target.value)}
                                                placeholder="Enter hardware ID (e.g., DEL4316)"
                                                style={{width: "100%"}}
                                            />
                                        </div>
                                    )}

                                    <div style={{display: "flex", gap: "10px", marginTop: "15px"}}>
                                        <button
                                            onClick={createGroup}
                                            disabled={!selectedAddTarget || (selectedAddTarget === "manual" && !manualEntry.trim())}
                                        >
                                            Create Group
                                        </button>
                                        <button onClick={() => {
                                            setShowAddUI(false)
                                            setSelectedAddTarget("")
                                            setManualEntry("")
                                        }}>
                                            Cancel
                                        </button>
                                    </div>

                                    <div style={{fontSize: "12px", opacity: "0.7", marginTop: "10px"}}>
                                        This will create a new group where both monitors share the same DDC/CI settings.
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </SettingsChild>
        </SettingsOption>
    )
}

function findVCPCodeName(code) {
    for (const name in VCP) {
        if (VCP[name] == code) {
            return name
        }
    }
    return false
}
