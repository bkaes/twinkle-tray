import React from "react"

export default function VCPButton(props) {
    const { monitor, vcp, value, label, onClick, icon, iconCode, className } = props

    const handleClick = () => {
        setVCP(monitor.id, parseInt(vcp), value)
        if(onClick) onClick(value)
    }

    const renderIcon = () => {
        if (iconCode) {
            return <span className="vcp-button-icon icon vfix" dangerouslySetInnerHTML={{__html: `&#x${iconCode};`}}></span>
        }
        if (icon) {
            return <span className="vcp-button-icon">{icon}</span>
        }
        return null
    }

    return (
        <button 
            className={`vcp-button ${className || ''}`}
            onClick={handleClick}
            title={label || `VCP ${vcp} = ${value}`}
        >
            {renderIcon()}
            {label && <span className="vcp-button-label">{label}</span>}
        </button>
    )
}

function setVCP(monitor, code, value) {
    window.dispatchEvent(new CustomEvent("setVCP", {
        detail: {
            monitor,
            code,
            value
        }
    }))
}