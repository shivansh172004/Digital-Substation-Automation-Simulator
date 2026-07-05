// =======================================================
// DIGITAL SUBSTATION AUTOMATION SIMULATOR
// Author : Shivansh Sharma
// Version : 1.0
// =======================================================

"use strict";

// =======================================================
// DOM ELEMENTS
// =======================================================

// ---------- IED 1 ----------
const ied1Voltage=document.getElementById("ied1Voltage");
const ied1Current=document.getElementById("ied1Current");
const ied1Frequency=document.getElementById("ied1Frequency");
const ied1Temperature=document.getElementById("ied1Temperature");
const ied1Power=document.getElementById("ied1Power");
const ied1Breaker=document.getElementById("ied1Breaker");

// ---------- IED 2 ----------
const ied2Voltage=document.getElementById("ied2Voltage");
const ied2Current=document.getElementById("ied2Current");
const ied2Frequency=document.getElementById("ied2Frequency");
const ied2Temperature=document.getElementById("ied2Temperature");
const ied2Power=document.getElementById("ied2Power");
const ied2Breaker=document.getElementById("ied2Breaker");

// ---------- RTU ----------
const rtuData=document.getElementById("rtuData");

// ---------- Gateway ----------
const gatewayData=document.getElementById("gatewayData");

// ---------- SCADA ----------
const scadaVoltage=document.getElementById("scadaVoltage");
const scadaCurrent=document.getElementById("scadaCurrent");
const scadaFrequency=document.getElementById("scadaFrequency");
const scadaTemperature=document.getElementById("scadaTemperature");
const scadaPower=document.getElementById("scadaPower");
const scadaBreaker=document.getElementById("scadaBreaker");

const switchStatus=document.getElementById("switchStatus");
const alarmStatus=document.getElementById("alarmStatus");
const commStatus=document.getElementById("commStatus");

const packetCount=document.getElementById("packetCount");
const connectedDevices=document.getElementById("connectedDevices");

// ---------- Buttons ----------
const openBreakerBtn=document.getElementById("openBreaker");
const closeBreakerBtn=document.getElementById("closeBreaker");
const generateFaultBtn=document.getElementById("generateFault");
const resetAlarmBtn=document.getElementById("resetAlarm");
const exportHistorianBtn=document.getElementById("exportHistorian");
const exportDisturbanceBtn =
document.getElementById(
    "exportDisturbance"
);
const raiseTapBtn =
document.getElementById("raiseTap");
const lowerTapBtn =
document.getElementById("lowerTap");

// ---------- Logs ----------
const protocolLog=document.getElementById("protocolLog");
const alarmLog=document.getElementById("alarmLog");
const eventTable=document.getElementById("eventTable");

// ---------- Network ----------
const nodes=[
document.getElementById("n1"),
document.getElementById("n2"),
document.getElementById("n3"),
document.getElementById("n4"),
document.getElementById("n5"),
document.getElementById("n6"),
document.getElementById("n7")
];

// =======================================================
// GLOBAL VARIABLES
// =======================================================

let breakerClosed=true;

let communicationHealthy=true;

let faultActive=false;

let relayTrip=false;

let alarmActive=false;

let packetCounter=0;

let eventCounter=0;

// =======================================================
// MEASUREMENTS
// =======================================================

const measurements={

voltage:220,

current:12,

frequency:50,

temperature:31,

power:2640

};

const HISTORIAN = {

    measurements:[],

    alarms:[],

    events:[],

    maxRecords:1000

};

// =======================================================
// IED OBJECTS
// =======================================================

const IED1={

name:"IED1",

voltage:220,

current:12,

frequency:50,

temperature:30,

power:2640,

breaker:"Closed"

};

const IED2={

name:"IED2",

voltage:220,

current:11.5,

frequency:50,

temperature:31,

power:2530,

breaker:"Closed"

};

// =======================================================
// ARRAYS
// =======================================================

const eventHistory=[];

const protocolHistory=[];

const alarmHistory=[];

// =======================================================
// CHART ARRAYS
// =======================================================

const chartLabels=[];

const voltageHistory=[];

const currentHistory=[];

const frequencyHistory=[];

// =======================================================
// UTILITY FUNCTIONS
// =======================================================

function random(min,max){

return Math.random()*(max-min)+min;

}

function now(){

return new Date().toLocaleTimeString();

}

function limit(value,min,max){

return Math.max(min,Math.min(max,value));

}

function logProtocol(text){

protocolHistory.push(now()+"  "+text);

if(protocolHistory.length>60)

protocolHistory.shift();

protocolLog.textContent=protocolHistory.join("\n");

}

function logAlarm(text){

alarmHistory.push(text);

historianRecordAlarm(text);

const div=document.createElement("div");

div.className="alarm";

div.innerText=now()+"  "+text;

alarmLog.prepend(div);

}

function logEvent(device,event,protocol){

historianRecordEvent(event);


const row=document.createElement("tr");

row.innerHTML=`
<td>${now()}</td>
<td>${device}</td>
<td>${event}</td>
<td>${protocol}</td>
`;

eventTable.prepend(row);

eventCounter++;

}

// =======================================================
// PART 2
// CHART.JS INITIALIZATION
// =======================================================

// -----------------------------
// Voltage Chart
// -----------------------------
const voltageChart = new Chart(
document.getElementById("voltageChart"),
{
    type:"line",
    data:{
        labels:chartLabels,
        datasets:[
        {
            label:"Voltage (V)",
            data:voltageHistory,
            borderColor:"#22c55e",
            backgroundColor:"rgba(34,197,94,0.15)",
            borderWidth:2,
            fill:true,
            tension:0.35,
            pointRadius:0
        }]
    },
    options:{
        responsive:true,
        maintainAspectRatio:false,
        animation:false,
        plugins:{
            legend:{
                labels:{
                    color:"#000"
                }
            }
        },
        scales:{
            x:{
                ticks:{
                    display:false
                }
            },
            y:{
                min:180,
                max:260
            }
        }
    }
}
);

// -----------------------------
// Current Chart
// -----------------------------
const currentChart = new Chart(
document.getElementById("currentChart"),
{
    type:"line",
    data:{
        labels:chartLabels,
        datasets:[
        {
            label:"Current (A)",
            data:currentHistory,
            borderColor:"#2563eb",
            backgroundColor:"rgba(37,99,235,.15)",
            borderWidth:2,
            fill:true,
            tension:.35,
            pointRadius:0
        }]
    },
    options:{
        responsive:true,
        maintainAspectRatio:false,
        animation:false,
        plugins:{
            legend:{
                labels:{
                    color:"#000"
                }
            }
        },
        scales:{
            x:{
                ticks:{
                    display:false
                }
            },
            y:{
                min:0,
                max:100
            }
        }
    }
}
);

// -----------------------------
// Frequency Chart
// -----------------------------
const frequencyChart = new Chart(
document.getElementById("frequencyChart"),
{
    type:"line",
    data:{
        labels:chartLabels,
        datasets:[
        {
            label:"Frequency (Hz)",
            data:frequencyHistory,
            borderColor:"#ef4444",
            backgroundColor:"rgba(239,68,68,.15)",
            borderWidth:2,
            fill:true,
            tension:.35,
            pointRadius:0
        }]
    },
    options:{
        responsive:true,
        maintainAspectRatio:false,
        animation:false,
        plugins:{
            legend:{
                labels:{
                    color:"#000"
                }
            }
        },
        scales:{
            x:{
                ticks:{
                    display:false
                }
            },
            y:{
                min:45,
                max:55
            }
        }
    }
}
);

// =======================================================
// GRAPH FUNCTIONS
// =======================================================

// Maximum number of points displayed
const MAX_GRAPH_POINTS = 40;

// Add one sample to all charts
function pushChartData(voltage,current,frequency){

    chartLabels.push("");

    voltageHistory.push(voltage);

    currentHistory.push(current);

    frequencyHistory.push(frequency);

    if(chartLabels.length > MAX_GRAPH_POINTS){

        chartLabels.shift();

        voltageHistory.shift();

        currentHistory.shift();

        frequencyHistory.shift();

    }

    voltageChart.update();

    currentChart.update();

    frequencyChart.update();

}

// Clear all graph history
function resetCharts(){

    chartLabels.length = 0;

    voltageHistory.length = 0;

    currentHistory.length = 0;

    frequencyHistory.length = 0;

    voltageChart.update();

    currentChart.update();

    frequencyChart.update();

}

// Initialize graphs with nominal values
function initializeCharts(){

    for(let i=0;i<20;i++){

        pushChartData(
            220,
            12,
            50
        );

    }

}

// Call once during startup
initializeCharts();

// =======================================================
// PART 3
// IED MEASUREMENT ENGINE
// =======================================================

// Generate normal operating measurements
function generateMeasurements() {

    // -----------------------------
    // Voltage
    // -----------------------------
    if (!faultActive) {

        measurements.voltage = limit(
            220 + random(-4, 4),
            214,
            226
        );

    } else {

        measurements.voltage = limit(
            140 + random(-15, 15),
            90,
            170
        );

    }

    // -----------------------------
    // Current
    // -----------------------------
    if (!faultActive) {

        measurements.current = limit(
            12 + random(-1, 1),
            10,
            14
        );

    } else {

        measurements.current = limit(
            65 + random(-8, 10),
            50,
            80
        );

    }

    // -----------------------------
    // Frequency
    // -----------------------------
    measurements.frequency = limit(
        50 + random(-0.15, 0.15),
        49.5,
        50.5
    );

    // -----------------------------
    // Temperature
    // -----------------------------
    measurements.temperature = limit(
        measurements.temperature + random(-0.2, 0.3),
        28,
        75
    );

    // -----------------------------
    // Power
    // -----------------------------
    measurements.power =
        measurements.voltage *
        measurements.current;

}

// =======================================================
// UPDATE IED 1
// =======================================================

function updateIED1() {

    IED1.voltage = measurements.voltage;

    IED1.current = measurements.current;

    IED1.frequency = measurements.frequency;

    IED1.temperature = measurements.temperature;

    IED1.power = measurements.power;

    IED1.breaker = breakerClosed ? "Closed" : "Open";

    ied1Voltage.innerText =
        IED1.voltage.toFixed(1) + " V";

    ied1Current.innerText =
        IED1.current.toFixed(2) + " A";

    ied1Frequency.innerText =
        IED1.frequency.toFixed(2) + " Hz";

    ied1Temperature.innerText =
        IED1.temperature.toFixed(1) + " °C";

    ied1Power.innerText =
        IED1.power.toFixed(0) + " W";

    ied1Breaker.innerText =
        IED1.breaker;

}

// =======================================================
// UPDATE IED 2
// =======================================================

function updateIED2() {

    IED2.voltage =
        measurements.voltage + random(-1.5, 1.5);

    IED2.current =
        measurements.current + random(-0.4, 0.4);

    IED2.frequency =
        measurements.frequency + random(-0.02, 0.02);

    IED2.temperature =
        measurements.temperature + random(-0.8, 0.8);

    IED2.power =
        IED2.voltage * IED2.current;

    IED2.breaker =
        breakerClosed ? "Closed" : "Open";

    ied2Voltage.innerText =
        IED2.voltage.toFixed(1) + " V";

    ied2Current.innerText =
        IED2.current.toFixed(2) + " A";

    ied2Frequency.innerText =
        IED2.frequency.toFixed(2) + " Hz";

    ied2Temperature.innerText =
        IED2.temperature.toFixed(1) + " °C";

    ied2Power.innerText =
        IED2.power.toFixed(0) + " W";

    ied2Breaker.innerText =
        IED2.breaker;

}

// =======================================================
// UPDATE SCADA
// =======================================================

function updateSCADA() {

    scadaVoltage.innerText =
        measurements.voltage.toFixed(1) + " V";

    scadaCurrent.innerText =
        measurements.current.toFixed(2) + " A";

    scadaFrequency.innerText =
        measurements.frequency.toFixed(2) + " Hz";

    scadaTemperature.innerText =
        measurements.temperature.toFixed(1) + " °C";

    scadaPower.innerText =
        measurements.power.toFixed(0) + " W";

    scadaBreaker.innerText =
        breakerClosed ? "Closed" : "Open";

    commStatus.innerText =
        communicationHealthy ? "Online" : "Offline";

    switchStatus.innerText =
        communicationHealthy ? "Online" : "Offline";

    alarmStatus.innerText =
        alarmActive ? "FAULT" : "Normal";

}

// =======================================================
// GRAPH UPDATE
// =======================================================

function updateGraphs() {

    pushChartData(
        measurements.voltage,
        measurements.current,
        measurements.frequency
    );

}

// =======================================================
// COMPLETE MEASUREMENT UPDATE
// =======================================================

function updateMeasurements() {

    generateMeasurements();

    updateIED1();

    updateIED2();

    updateSCADA();

    updateGraphs();

}

// =======================================================
// PART 4
// RTU + GATEWAY COMMUNICATION ENGINE
// =======================================================

// =======================================================
// RTU
// =======================================================

function updateRTU(){

    const data =
`========= RTU =========

Timestamp : ${now()}

IED1 Voltage : ${IED1.voltage.toFixed(2)} V
IED1 Current : ${IED1.current.toFixed(2)} A
IED1 Frequency : ${IED1.frequency.toFixed(2)} Hz
IED1 Temperature : ${IED1.temperature.toFixed(1)} °C
IED1 Power : ${IED1.power.toFixed(0)} W

IED2 Voltage : ${IED2.voltage.toFixed(2)} V
IED2 Current : ${IED2.current.toFixed(2)} A
IED2 Frequency : ${IED2.frequency.toFixed(2)} Hz
IED2 Temperature : ${IED2.temperature.toFixed(1)} °C
IED2 Power : ${IED2.power.toFixed(0)} W

Breaker Status : ${breakerClosed ? "CLOSED" : "OPEN"}

Communication : ${communicationHealthy ? "ONLINE" : "OFFLINE"}
`;

    rtuData.textContent = data;

}

// =======================================================
// IEC61850 MESSAGE
// =======================================================

function createIEC61850Packet(){

    return {

        protocol:"IEC61850",

        source:"IED",

        destination:"RTU",

        timestamp:now(),

        data:{

            voltage:measurements.voltage,

            current:measurements.current,

            frequency:measurements.frequency,

            temperature:measurements.temperature,

            power:measurements.power,

            breaker:breakerClosed

        }

    };

}

// =======================================================
// IEC104 CONVERSION
// =======================================================

function convertIEC104(packet){

    return {

        protocol:"IEC104",

        source:"Gateway",

        destination:"SCADA",

        timestamp:packet.timestamp,

        payload:packet.data

    };

}

// =======================================================
// MODBUS CONVERSION
// =======================================================

function convertModbus(packet){

    return {

        protocol:"Modbus",

        holdingRegisters:[

            packet.payload.voltage,

            packet.payload.current,

            packet.payload.frequency,

            packet.payload.temperature,

            packet.payload.power,

            packet.payload.breaker ? 1 : 0

        ]

    };

}

// =======================================================
// GATEWAY
// =======================================================

function updateGateway(){

    const iecPacket = createIEC61850Packet();

    const iec104 = convertIEC104(iecPacket);

    const modbus = convertModbus(iec104);

    gatewayData.textContent =

`========= GATEWAY =========

Incoming Protocol

IEC61850

↓

Converted Protocol

IEC104

↓

Converted Protocol

Modbus

--------------------------------

Voltage :

${iec104.payload.voltage.toFixed(2)} V

Current :

${iec104.payload.current.toFixed(2)} A

Frequency :

${iec104.payload.frequency.toFixed(2)} Hz

Temperature :

${iec104.payload.temperature.toFixed(1)} °C

Power :

${iec104.payload.power.toFixed(0)} W

Holding Registers

${JSON.stringify(modbus.holdingRegisters,null,2)}
`;

}

// =======================================================
// PACKET COUNTER
// =======================================================

function updatePacketCounter(){

    if(!communicationHealthy)
        return;

    packetCounter += Math.floor(random(5,15));

    packetCount.innerText = packetCounter;

}

// =======================================================
// PROTOCOL LOGGER
// =======================================================

function updateProtocolLog(){

    if(!communicationHealthy)
        return;

    logProtocol(
        "[IEC61850] IED → RTU"
    );

    logProtocol(
        "[IEC104] RTU → Gateway"
    );

    logProtocol(
        "[Modbus] Gateway → SCADA"
    );

}

// =======================================================
// COMMUNICATION ENGINE
// =======================================================

function communicationEngine(){

    updateRTU();

    updateGateway();

    updatePacketCounter();

    updateProtocolLog();

}

// =======================================================
// PART 5
// PROTECTION RELAY LOGIC
// =======================================================

// ANSI Relay Settings
const relaySettings = {

    overVoltage: 235,      // ANSI 59

    underVoltage: 190,     // ANSI 27

    overCurrent: 40,       // ANSI 50/51

    overFrequency: 50.8,   // ANSI 81O

    underFrequency: 49.2   // ANSI 81U

};

// =======================================================
// RELAY TRIP
// =======================================================

function tripBreaker(reason){

    if(relayTrip)
        return;

    relayTrip = true;

    dashboard.trips++;

    breakerClosed = false;

    alarmActive = true;

    ied1Breaker.innerText = "Open";

    ied2Breaker.innerText = "Open";

    scadaBreaker.innerText = "Open";

    alarmStatus.innerText = "FAULT";

    logAlarm(reason);

    logEvent(
        "Protection Relay",
        reason,
        "IEC61850"
    );

    logProtocol(
        "[TRIP] Breaker opened automatically"
    );

}

// =======================================================
// RELAY RESET
// =======================================================

function resetRelay(){

    relayTrip = false;

    breakerClosed = true;

    faultActive = false;

    alarmActive = false;

    ied1Breaker.innerText = "Closed";

    ied2Breaker.innerText = "Closed";

    scadaBreaker.innerText = "Closed";

    alarmStatus.innerText = "Normal";

    logEvent(
        "Relay",
        "Protection Reset",
        "HMI"
    );

}

// =======================================================
// OVERCURRENT PROTECTION
// ANSI 50 / 51
// =======================================================

function checkOverCurrent(){

    if(measurements.current >
        relaySettings.overCurrent){

        tripBreaker("ANSI 50/51 Over Current");

    }

}

// =======================================================
// OVER VOLTAGE
// ANSI 59
// =======================================================

function checkOverVoltage(){

    if(measurements.voltage >
        relaySettings.overVoltage){

        tripBreaker("ANSI 59 Over Voltage");

    }

}

// =======================================================
// UNDER VOLTAGE
// ANSI 27
// =======================================================

function checkUnderVoltage(){

    if(measurements.voltage <
        relaySettings.underVoltage){

        tripBreaker("ANSI 27 Under Voltage");

    }

}

// =======================================================
// OVER FREQUENCY
// ANSI 81O
// =======================================================

function checkOverFrequency(){

    if(measurements.frequency >
        relaySettings.overFrequency){

        tripBreaker("ANSI 81 Over Frequency");

    }

}

// =======================================================
// UNDER FREQUENCY
// ANSI 81U
// =======================================================

function checkUnderFrequency(){

    if(measurements.frequency <
        relaySettings.underFrequency){

        tripBreaker("ANSI 81 Under Frequency");

    }

}

// =======================================================
// RELAY HEALTH CHECK
// =======================================================

function relaySelfTest(){

    if(!communicationHealthy){

        logProtocol(
            "[Relay] Waiting for communication..."
        );

    }

}

// =======================================================
// MAIN PROTECTION ENGINE
// =======================================================

function protectionEngine(){

    if(!breakerClosed)
        return;

    checkOverCurrent();

    checkOverVoltage();

    checkUnderVoltage();

    checkOverFrequency();

    checkUnderFrequency();

    relaySelfTest();

}

// =======================================================
// PART 6
// FAULT SIMULATION ENGINE
// =======================================================

// =======================================================
// FAULT TYPES
// =======================================================

const FaultType = {

    NONE : "Normal",

    LG : "Single Line-Ground",

    LL : "Line-Line",

    LLG : "Double Line-Ground",

    LLL : "Three Phase Fault"

};

let currentFault = FaultType.NONE;

let faultStartTime = 0;

let faultDuration = 5000;

// =======================================================
// RANDOM FAULT TYPE
// =======================================================

function randomFaultType(){

    const faults = [

        FaultType.LG,

        FaultType.LL,

        FaultType.LLG,

        FaultType.LLL

    ];

    return faults[
        Math.floor(Math.random()*faults.length)
    ];

}

// =======================================================
// START FAULT
// =======================================================

function startFault(){

    if(faultActive)
        return;

    currentFault = randomFaultType();

    faultActive = true;

    dashboard.faults++;

    faultStartTime = Date.now();

    communicationHealthy = true;

    alarmActive = true;

    logAlarm(currentFault + " Detected");

    logEvent(

        "Protection Relay",

        currentFault,

        "IEC61850"

    );

    logProtocol(

        "[FAULT] " + currentFault

    );

}

// =======================================================
// CLEAR FAULT
// =======================================================

function clearFault(){

    faultActive = false;

    currentFault = FaultType.NONE;

    measurements.temperature = 32;

    logEvent(

        "Relay",

        "Fault Cleared",

        "SCADA"

    );

    logProtocol(

        "[FAULT] Cleared"

    );

}

// =======================================================
// APPLY FAULT EFFECTS
// =======================================================

function applyFaultEffects(){

    if(!faultActive)
        return;

    switch(currentFault){

        // -------------------------
        // L-G Fault
        // -------------------------

        case FaultType.LG:

            measurements.voltage =
                random(150,175);

            measurements.current =
                random(45,60);

            measurements.frequency =
                random(49.7,50);

            measurements.temperature +=
                random(.5,1.2);

        break;

        // -------------------------
        // L-L Fault
        // -------------------------

        case FaultType.LL:

            measurements.voltage =
                random(110,160);

            measurements.current =
                random(60,85);

            measurements.frequency =
                random(49.5,49.9);

            measurements.temperature +=
                random(.8,1.5);

        break;

        // -------------------------
        // Double Line Ground
        // -------------------------

        case FaultType.LLG:

            measurements.voltage =
                random(90,140);

            measurements.current =
                random(75,110);

            measurements.frequency =
                random(49.3,49.8);

            measurements.temperature +=
                random(1.2,2.0);

        break;

        // -------------------------
        // Three Phase Fault
        // -------------------------

        case FaultType.LLL:

            measurements.voltage =
                random(20,80);

            measurements.current =
                random(120,180);

            measurements.frequency =
                random(48.8,49.4);

            measurements.temperature +=
                random(2,3);

        break;

    }

    measurements.power =
        measurements.voltage *
        measurements.current;

}

// =======================================================
// AUTO CLEAR
// =======================================================

function autoClearFault(){

    if(!faultActive)
        return;

    if(

        Date.now()

        -

        faultStartTime

        >

        faultDuration

    ){

        clearFault();

    }

}

// =======================================================
// NETWORK INDICATION
// =======================================================

function updateNetworkFault(){

    if(faultActive){

        nodes.forEach(node=>{

            node.classList.add("offline");

        });

    }

    else{

        nodes.forEach(node=>{

            node.classList.remove("offline");

        });

    }

}

// =======================================================
// COMPLETE FAULT ENGINE
// =======================================================

function faultEngine(){

    applyFaultEffects();

    autoClearFault();

    updateNetworkFault();

}

// =======================================================
// PART 7
// HMI CONTROLS & OPERATOR COMMANDS
// =======================================================

// =======================================================
// OPEN BREAKER
// =======================================================

function openBreaker(){

    if(!breakerClosed)
        return;

    breakerClosed = false;

    relayTrip = false;

    IED1.breaker = "Open";
    IED2.breaker = "Open";

    ied1Breaker.innerText = "Open";
    ied2Breaker.innerText = "Open";
    scadaBreaker.innerText = "Open";

    logEvent(
        "HMI",
        "Breaker Open Command",
        "IEC61850"
    );

    logProtocol(
        "[HMI] Breaker OPEN"
    );

}

// =======================================================
// CLOSE BREAKER
// =======================================================

function closeBreaker(){

    if(breakerClosed)
        return;

    if(faultActive){

        logAlarm(
            "Cannot Close Breaker During Fault"
        );

        logProtocol(
            "[HMI] Close Rejected"
        );

        return;

    }

    if(!syncRelay.synchronized){

    logAlarm(

        "ANSI 25 Synchronism Check Failed"

    );

    logProtocol(

        "[ANSI25] Close Blocked"

    );

    return;

}

    breakerClosed = true;

    relayTrip = false;

    alarmActive = false;

    IED1.breaker = "Closed";
    IED2.breaker = "Closed";

    ied1Breaker.innerText = "Closed";
    ied2Breaker.innerText = "Closed";
    scadaBreaker.innerText = "Closed";
    alarmStatus.innerText = "Normal";

    logEvent(
        "HMI",
        "Breaker Close Command",
        "IEC61850"
    );

    logProtocol(
        "[HMI] Breaker CLOSED"
    );

}

// =======================================================
// GENERATE FAULT BUTTON
// =======================================================

function generateFaultCommand(){

    if(faultActive)
        return;

    startFault();

    logEvent(
        "Operator",
        "Fault Injected",
        "HMI"
    );

}

// =======================================================
// RESET ALARM BUTTON
// =======================================================

function resetAlarmCommand(){

    if(faultActive){

        logAlarm(
            "Fault Still Active"
        );

        return;

    }

    alarmActive = false;

    relayTrip = false;

    alarmStatus.innerText = "Normal";

    alarmLog.innerHTML = "";

    logEvent(
        "Operator",
        "Alarm Reset",
        "HMI"
    );

    logProtocol(
        "[HMI] Alarm Reset"
    );

}

// =======================================================
// SIMULATE COMMUNICATION LOSS
// =======================================================

function communicationFailure(){

    communicationHealthy = false;

    commStatus.innerText = "Offline";

    switchStatus.innerText = "Offline";

    logAlarm(
        "Communication Failure"
    );

    logEvent(
        "Switch",
        "Communication Lost",
        "Ethernet"
    );

    logProtocol(
        "[NETWORK] Offline"
    );

}

// =======================================================
// RESTORE COMMUNICATION
// =======================================================

function restoreCommunication(){

    communicationHealthy = true;

    commStatus.innerText = "Online";

    switchStatus.innerText = "Online";

    logEvent(
        "Switch",
        "Communication Restored",
        "Ethernet"
    );

    logProtocol(
        "[NETWORK] Online"
    );

}

// =======================================================
// BUTTON EVENTS
// =======================================================

openBreakerBtn.addEventListener(

    "click",

    openBreaker

);

closeBreakerBtn.addEventListener(

    "click",

    closeBreaker

);

generateFaultBtn.addEventListener(

    "click",

    generateFaultCommand

);

resetAlarmBtn.addEventListener(

    "click",

    resetAlarmCommand

);

exportHistorianBtn.addEventListener(

    "click",

    exportAllHistorian

);

exportDisturbanceBtn.addEventListener(

    "click",

    exportDisturbanceCSV

);

raiseTapBtn.addEventListener(
    "click",
    raiseTapCommand
);

lowerTapBtn.addEventListener(
    "click",
    lowerTapCommand
);

// =======================================================
// RANDOM COMMUNICATION DISTURBANCE
// =======================================================

setInterval(()=>{

    if(faultActive)
        return;

    if(Math.random()<0.015){

        communicationFailure();

        setTimeout(

            restoreCommunication,

            3000

        );

    }

},1000);

// =======================================================
// PART 8
// MAIN SIMULATION LOOP
// =======================================================

// =======================================================
// STARTUP
// =======================================================

function initializeSimulator(){

    connectedDevices.innerText = "7";

    packetCount.innerText = "0";

    switchStatus.innerText = "Online";

    commStatus.innerText = "Online";

    alarmStatus.innerText = "Normal";

    logProtocol("========== DIGITAL SUBSTATION ==========");

    logProtocol("Simulator Started");

    logProtocol("IEC61850 Communication Online");

    logProtocol("IEC104 Gateway Ready");

    logProtocol("Modbus Server Ready");

    logProtocol("SCADA Connected");

    logEvent(
        "System",
        "Simulator Started",
        "Internal"
    );

}

initializeSimulator();

// =======================================================
// FAST LOOP (200 ms)
// Measurements + Communication
// =======================================================

function fastLoop(){

    if(!breakerClosed){

        measurements.current = 0;

        measurements.power = 0;

    }

    updateMeasurements();

    communicationEngine();

}

setInterval(

    fastLoop,

    200

);

// =======================================================
// PROTECTION LOOP (500 ms)
// =======================================================

function protectionLoop(){

    protectionEngine();

}

setInterval(

    protectionLoop,

    500

);

// =======================================================
// FAULT LOOP (250 ms)
// =======================================================

function faultLoop(){

    faultEngine();

}

setInterval(

    faultLoop,

    250

);

// =======================================================
// HEARTBEAT
// =======================================================

function heartbeat(){

    if(!communicationHealthy)
        return;

    packetCounter++;

    packetCount.innerText = packetCounter;

}

setInterval(

    heartbeat,

    1000

);

// =======================================================
// RANDOM TEMPERATURE DRIFT
// =======================================================

setInterval(()=>{

    if(faultActive)
        return;

    measurements.temperature += random(-0.1,0.15);

    measurements.temperature = limit(

        measurements.temperature,

        28,

        45

    );

},1500);

// =======================================================
// NETWORK ANIMATION
// =======================================================

let animationIndex = 0;

function animateNetwork(){

    if(!communicationHealthy)
        return;

    nodes.forEach(node=>{

        node.style.opacity="0.55";

    });

    nodes[animationIndex].style.opacity="1";

    animationIndex++;

    if(animationIndex>=nodes.length)

        animationIndex=0;

}

setInterval(

    animateNetwork,

    300

);

// =======================================================
// AUTO EVENT GENERATOR
// =======================================================

const autoEvents=[

"GOOSE Message",

"MMS Report",

"Time Synchronization",

"Status Scan",

"Analog Update",

"Binary Input",

"Protection Poll",

"Heartbeat",

"Sequence Counter Updated",

"Dataset Published"

];

setInterval(()=>{

    if(!communicationHealthy)
        return;

    const event=

    autoEvents[

        Math.floor(

            random(0,autoEvents.length)

        )

    ];

    logEvent(

        "Gateway",

        event,

        "IEC61850"

    );

},5000);

// =======================================================
// MEMORY MANAGEMENT
// =======================================================

setInterval(()=>{

    while(eventTable.children.length>100)

        eventTable.removeChild(

            eventTable.lastChild

        );

},10000);

// =======================================================
// WATCHDOG TIMER
// =======================================================

setInterval(()=>{

    if(!communicationHealthy)

        return;

    logProtocol(

        "[WATCHDOG] System Healthy"

    );

},10000);

// =======================================================
// AUTO RECLOSE (OPTIONAL)
// =======================================================

setInterval(()=>{

    if(

        relayTrip &&

        !faultActive

    ){

        breakerClosed=true;

        relayTrip=false;

        alarmActive=false;

        scadaBreaker.innerText="Closed";

        ied1Breaker.innerText="Closed";

        ied2Breaker.innerText="Closed";

        alarmStatus.innerText="Normal";

        logEvent(

            "Protection",

            "Auto Reclose",

            "IEC61850"

        );

        logProtocol(

            "[Relay] Auto Reclose"

        );

    }

},3000);

// =======================================================
// CONSOLE MESSAGE
// =======================================================

console.log(

"Digital Substation Automation Simulator Running"

);

// =======================================================
// PART 9
// IEC 61850 GOOSE MESSAGING ENGINE
// =======================================================

// GOOSE Message Structure

class GooseMessage{

    constructor(source,destination,dataset){

        this.source=source;

        this.destination=destination;

        this.dataset=dataset;

        this.sequenceNumber=0;

        this.stateNumber=1;

        this.timestamp=new Date();

    }

    transmit(){

        this.sequenceNumber++;

        this.timestamp=new Date();

        packetCounter++;

        packetCount.innerText=packetCounter;

        logProtocol(

`[GOOSE]
SRC : ${this.source}
DST : ${this.destination}
STATE : ${this.stateNumber}
SEQ : ${this.sequenceNumber}`

        );

        logEvent(

            this.source,

            "GOOSE Published",

            "IEC61850"

        );

    }

}

// =======================================================
// GOOSE DATASET
// =======================================================

const gooseDataset={

    breakerStatus:true,

    trip:false,

    voltage:220,

    current:12,

    frequency:50,

    fault:false

};

// =======================================================
// GOOSE INSTANCE
// =======================================================

const goosePublisher=

new GooseMessage(

    "IED1",

    "IED2",

    gooseDataset

);

// =======================================================
// UPDATE DATASET
// =======================================================

function updateGooseDataset(){

    gooseDataset.breakerStatus=

        breakerClosed;

    gooseDataset.trip=

        relayTrip;

    gooseDataset.voltage=

        measurements.voltage;

    gooseDataset.current=

        measurements.current;

    gooseDataset.frequency=

        measurements.frequency;

    gooseDataset.fault=

        faultActive;

}

// =======================================================
// PUBLISH GOOSE
// =======================================================

function publishGoose(){

    if(!communicationHealthy)

        return;

    updateGooseDataset();

    goosePublisher.transmit();

}

// =======================================================
// GOOSE RECEIVER
// =======================================================

function receiveGoose(){

    if(!communicationHealthy)

        return;

    if(gooseDataset.trip){

        logProtocol(

"[GOOSE RX] Trip Received"

        );

    }

    if(gooseDataset.fault){

        logProtocol(

"[GOOSE RX] Fault Information Updated"

        );

    }

}

// =======================================================
// HIGH SPEED GOOSE NETWORK
// =======================================================

setInterval(()=>{

    publishGoose();

    receiveGoose();

},500);

// =======================================================
// PART 10
// IEC 61850 SAMPLED VALUES (SV) ENGINE
// =======================================================

// =======================================================
// MERGING UNIT
// =======================================================

class MergingUnit{

    constructor(name){

        this.name=name;

        this.sampleCount=0;

        this.lastTimestamp=new Date();

    }

    createSample(){

        this.sampleCount++;

        this.lastTimestamp=new Date();

        return{

            sampleNumber:this.sampleCount,

            timestamp:this.lastTimestamp.toLocaleTimeString(),

            phaseA:{

                voltage:measurements.voltage+random(-1,1),

                current:measurements.current+random(-0.2,0.2)

            },

            phaseB:{

                voltage:measurements.voltage+random(-2,2),

                current:measurements.current+random(-0.3,0.3)

            },

            phaseC:{

                voltage:measurements.voltage+random(-1.5,1.5),

                current:measurements.current+random(-0.25,0.25)

            }

        };

    }

}

// =======================================================
// MERGING UNIT INSTANCE
// =======================================================

const MU1=new MergingUnit("MU-1");

// =======================================================
// LAST SAMPLE
// =======================================================

let latestSVPacket=null;

// =======================================================
// TRANSMIT SV
// =======================================================

function transmitSV(){

    if(!communicationHealthy)
        return;

    latestSVPacket=MU1.createSample();

    packetCounter++;

    packetCount.innerText=packetCounter;

    logProtocol(

`[SV]
MU : ${MU1.name}
Sample : ${latestSVPacket.sampleNumber}
VA : ${latestSVPacket.phaseA.voltage.toFixed(2)} V
IA : ${latestSVPacket.phaseA.current.toFixed(2)} A`

    );

}

// =======================================================
// RECEIVE SV
// =======================================================

function receiveSV(){

    if(!latestSVPacket)
        return;

    if(!communicationHealthy)
        return;

    logEvent(

        "Protection Relay",

        "SV Frame Received",

        "IEC61850-SV"

    );

}

// =======================================================
// CT SIMULATION
// =======================================================

function simulateCT(){

    return{

        ratio:"400/1",

        secondaryCurrent:

        measurements.current/400

    };

}

// =======================================================
// PT SIMULATION
// =======================================================

function simulatePT(){

    return{

        ratio:"220000/110",

        secondaryVoltage:

        measurements.voltage/2000

    };

}

// =======================================================
// DISPLAY CT/PT
// =======================================================

function updateInstrumentTransformer(){

    const ct=simulateCT();

    const pt=simulatePT();

    logProtocol(

`[CT/PT]
CT Secondary : ${ct.secondaryCurrent.toFixed(4)} A
PT Secondary : ${pt.secondaryVoltage.toFixed(4)} V`

    );

}

// =======================================================
// COMPLETE SV ENGINE
// =======================================================

function sampledValueEngine(){

    transmitSV();

    receiveSV();

    updateInstrumentTransformer();

}

// =======================================================
// HIGH SPEED STREAM
// =======================================================

// 20 frames/sec (simulation)

setInterval(()=>{

    sampledValueEngine();

},50);

// =======================================================
// PART 11C
// SINGLE LINE DIAGRAM CONTROLLER
// =======================================================

// -------------------------------------------------------
// Utility Functions
// -------------------------------------------------------

function setBreakerState(element, closed){

    if(!element) return;

    element.classList.remove("breaker-open","breaker-closed");

    if(closed){

        element.classList.add("breaker-closed");

    }
    else{

        element.classList.add("breaker-open");

    }

}

// -------------------------------------------------------

function setLineState(line, energized){

    if(!line) return;

    line.classList.remove("line-energized","line-fault","power-flow");

    if(energized){

        line.classList.add("line-energized");
        line.classList.add("power-flow");

    }

}

// -------------------------------------------------------

function setBusState(live){

    if(!busbar) return;

    busbar.classList.remove("bus-live","bus-dead");

    if(live){

        busbar.classList.add("bus-live");

    }
    else{

        busbar.classList.add("bus-dead");

    }

}

// -------------------------------------------------------

function setFeederState(feeder, live){

    if(!feeder) return;

    feeder.classList.remove("feeder-live","feeder-off");

    if(live){

        feeder.classList.add("feeder-live");

    }
    else{

        feeder.classList.add("feeder-off");

    }

}

// -------------------------------------------------------

function updateInstrumentStatus(){

    if(!ct1 || !pt1) return;

    ct1.classList.remove("instrument-active");
    pt1.classList.remove("instrument-active");

    if(breakerClosed){

        ct1.classList.add("instrument-active");
        pt1.classList.add("instrument-active");

    }

}

// -------------------------------------------------------
// Main SLD Update
// -------------------------------------------------------

function updateSingleLineDiagram(){

    // Main breaker

    setBreakerState(breaker1, breakerClosed);

    // Feeder breakers

    setBreakerState(breaker2, breakerClosed);

    setBreakerState(breaker3, breakerClosed);

    // Busbar

    setBusState(breakerClosed);

    // Feeders

    setFeederState(feeder1, breakerClosed);

    setFeederState(feeder2, breakerClosed);

    // Power lines

    setLineState(line1, breakerClosed);

    setLineState(line2, breakerClosed);

    setLineState(line3, breakerClosed);

    setLineState(line4, breakerClosed);

    setLineState(line5, breakerClosed);

    // CT/PT

    updateInstrumentStatus();

}

// -------------------------------------------------------
// Fault Animation
// -------------------------------------------------------

function updateFaultAnimation(){

    const lines = [

        line1,
        line2,
        line3,
        line4,
        line5

    ];

    lines.forEach(line=>{

        if(!line) return;

        line.classList.remove("line-fault");

        if(faultActive){

            line.classList.add("line-fault");

        }

    });

}

// -------------------------------------------------------
// Continuous Update
// -------------------------------------------------------

setInterval(()=>{

    updateSingleLineDiagram();

    updateFaultAnimation();

},200);

// -------------------------------------------------------
// Initial State
// -------------------------------------------------------

updateSingleLineDiagram();

// =======================================================
// PART 12
// TRANSFORMER DIFFERENTIAL PROTECTION (ANSI 87T)
// =======================================================

// -------------------------------------------------------
// Transformer Object
// -------------------------------------------------------

const transformer={

    name:"Power Transformer",

    primaryCurrent:0,

    secondaryCurrent:0,

    differentialCurrent:0,

    healthy:true

};

// -------------------------------------------------------
// Differential Relay Settings
// -------------------------------------------------------

const transformerRelay={

    pickupCurrent:8.0,

    enabled:true

};

// -------------------------------------------------------
// Simulate Transformer Currents
// -------------------------------------------------------

function updateTransformerCurrents(){

    transformer.primaryCurrent=

        measurements.current;

    if(!faultActive){

        transformer.secondaryCurrent=

            transformer.primaryCurrent

            +

            random(-0.4,0.4);

    }
    else{

        transformer.secondaryCurrent=

            transformer.primaryCurrent

            -

            random(12,25);

    }

    transformer.differentialCurrent=

        Math.abs(

            transformer.primaryCurrent

            -

            transformer.secondaryCurrent

        );

}

// -------------------------------------------------------
// Differential Protection
// -------------------------------------------------------

function checkTransformerDifferential(){

    if(!transformerRelay.enabled)
        return;

    if(

        transformer.differentialCurrent

        >

        transformerRelay.pickupCurrent

    ){

        transformer.healthy=false;

        tripBreaker(

            "ANSI 87T Transformer Differential"

        );

        logProtocol(

            "[87T] Differential Relay Operated"

        );

        logEvent(

            "Transformer",

            "Internal Fault",

            "IEC61850"

        );

    }
    else{

        transformer.healthy=true;

    }

}

// -------------------------------------------------------
// Transformer Status Display
// -------------------------------------------------------

function transformerStatus(){

    logProtocol(

`[Transformer]

Primary Current :

${transformer.primaryCurrent.toFixed(2)} A

Secondary Current :

${transformer.secondaryCurrent.toFixed(2)} A

Differential :

${transformer.differentialCurrent.toFixed(2)} A`

    );

}

// -------------------------------------------------------
// Complete Transformer Engine
// -------------------------------------------------------

function transformerProtectionEngine(){

    updateTransformerCurrents();

    checkTransformerDifferential();

    transformerStatus();

}

// -------------------------------------------------------
// Execute Every 300 ms
// -------------------------------------------------------

setInterval(

    transformerProtectionEngine,

    300

);

// =======================================================
// PART 13
// DISTANCE PROTECTION (ANSI 21)
// =======================================================

// -------------------------------------------------------
// Distance Relay
// -------------------------------------------------------

const distanceRelay={

    enabled:true,

    zone1:0.30,

    zone2:0.60,

    zone3:1.00,

    impedance:0,

    activeZone:0

};

// -------------------------------------------------------
// Calculate Apparent Impedance
// Z = V / I
// -------------------------------------------------------

function calculateImpedance(){

    if(measurements.current<=0.01){

        distanceRelay.impedance=9999;

        return;

    }

    distanceRelay.impedance=

        measurements.voltage/

        measurements.current;

}

// -------------------------------------------------------
// Determine Relay Zone
// -------------------------------------------------------

function evaluateDistanceRelay(){

    if(!distanceRelay.enabled)
        return;

    const normalized=

        distanceRelay.impedance/20;

    distanceRelay.activeZone=0;

    if(normalized<=distanceRelay.zone1){

        distanceRelay.activeZone=1;

    }

    else if(normalized<=distanceRelay.zone2){

        distanceRelay.activeZone=2;

    }

    else if(normalized<=distanceRelay.zone3){

        distanceRelay.activeZone=3;

    }

}

// -------------------------------------------------------
// Relay Decision
// -------------------------------------------------------

function operateDistanceRelay(){

    switch(distanceRelay.activeZone){

        case 1:

            tripBreaker(

                "ANSI 21 Zone-1 Distance Protection"

            );

            logProtocol(

                "[21] Zone-1 Trip"

            );

            break;

        case 2:

            logProtocol(

                "[21] Zone-2 Pickup"

            );

            break;

        case 3:

            logProtocol(

                "[21] Zone-3 Pickup"

            );

            break;

    }

}

// -------------------------------------------------------
// Relay Status
// -------------------------------------------------------

function distanceRelayStatus(){

    logProtocol(

`[Distance Relay]

Impedance :

${distanceRelay.impedance.toFixed(2)} Ω

Zone :

${distanceRelay.activeZone}`

    );

}

// -------------------------------------------------------
// Complete Engine
// -------------------------------------------------------

function distanceProtectionEngine(){

    calculateImpedance();

    evaluateDistanceRelay();

    operateDistanceRelay();

    distanceRelayStatus();

}

// -------------------------------------------------------

setInterval(

    distanceProtectionEngine,

    300

);

// =======================================================
// PART 14
// BUSBAR DIFFERENTIAL PROTECTION (ANSI 87B)
// =======================================================

// -------------------------------------------------------
// Busbar Object
// -------------------------------------------------------

const busbarProtection = {

    enabled: true,

    pickupCurrent: 6.0,

    incomingCurrent: 0,

    outgoingCurrent: 0,

    differentialCurrent: 0,

    healthy: true

};

// -------------------------------------------------------
// Measure Busbar Currents
// -------------------------------------------------------

function updateBusbarCurrents(){

    // Incoming current from transformer

    busbarProtection.incomingCurrent =
        measurements.current;

    // Outgoing current to feeders

    if(!faultActive){

        busbarProtection.outgoingCurrent =
            measurements.current +
            random(-0.5,0.5);

    }else{

        // Internal bus fault creates imbalance

        busbarProtection.outgoingCurrent =
            measurements.current -
            random(8,18);

    }

    busbarProtection.differentialCurrent =

        Math.abs(

            busbarProtection.incomingCurrent -

            busbarProtection.outgoingCurrent

        );

}

// -------------------------------------------------------
// Busbar Relay Logic
// -------------------------------------------------------

function checkBusbarProtection(){

    if(!busbarProtection.enabled)
        return;

    if(

        busbarProtection.differentialCurrent >

        busbarProtection.pickupCurrent

    ){

        busbarProtection.healthy = false;

        tripBreaker(

            "ANSI 87B Busbar Differential"

        );

        logProtocol(

            "[87B] Busbar Differential Trip"

        );

        logEvent(

            "Busbar",

            "Internal Bus Fault",

            "IEC61850"

        );

        updateBusbarVisual(false);

    }

    else{

        busbarProtection.healthy = true;

        updateBusbarVisual(true);

    }

}

// -------------------------------------------------------
// Update Busbar Visual
// -------------------------------------------------------

function updateBusbarVisual(healthy){

    if(!busbar)
        return;

    busbar.classList.remove(

        "bus-live",

        "bus-dead"

    );

    if(healthy && breakerClosed){

        busbar.classList.add("bus-live");

    }

    else{

        busbar.classList.add("bus-dead");

    }

}

// -------------------------------------------------------
// Feeder Status
// -------------------------------------------------------

function updateFeederStatus(){

    if(!feeder1 || !feeder2)
        return;

    feeder1.classList.remove(

        "feeder-live",

        "feeder-off"

    );

    feeder2.classList.remove(

        "feeder-live",

        "feeder-off"

    );

    if(

        breakerClosed &&

        busbarProtection.healthy

    ){

        feeder1.classList.add(

            "feeder-live"

        );

        feeder2.classList.add(

            "feeder-live"

        );

    }

    else{

        feeder1.classList.add(

            "feeder-off"

        );

        feeder2.classList.add(

            "feeder-off"

        );

    }

}

// -------------------------------------------------------
// Display Busbar Status
// -------------------------------------------------------

function busbarStatus(){

    logProtocol(

`[Busbar]

Incoming Current :

${busbarProtection.incomingCurrent.toFixed(2)} A

Outgoing Current :

${busbarProtection.outgoingCurrent.toFixed(2)} A

Differential :

${busbarProtection.differentialCurrent.toFixed(2)} A`

    );

}

// -------------------------------------------------------
// Complete Busbar Protection Engine
// -------------------------------------------------------

function busbarProtectionEngine(){

    updateBusbarCurrents();

    checkBusbarProtection();

    updateFeederStatus();

    busbarStatus();

}

// -------------------------------------------------------
// Execute Every 300 ms
// -------------------------------------------------------

setInterval(

    busbarProtectionEngine,

    300

);

// =======================================================
// PART 15
// TRANSFORMER THERMAL MODEL & OVERLOAD PROTECTION
// =======================================================

// -------------------------------------------------------
// Transformer Thermal Model
// -------------------------------------------------------

const transformerThermal={

    ambientTemperature:30,

    oilTemperature:35,

    windingTemperature:40,

    hotspotTemperature:45,

    loadPercentage:0,

    coolingState:"ONAN",     // Oil Natural Air Natural

    healthy:true

};

// -------------------------------------------------------
// Thermal Relay Settings
// -------------------------------------------------------

const thermalRelay={

    oilTrip:95,

    windingTrip:120,

    hotspotTrip:140,

    overloadLimit:125

};

// -------------------------------------------------------
// Calculate Transformer Loading
// -------------------------------------------------------

function calculateTransformerLoading(){

    transformerThermal.loadPercentage=

        (measurements.current/12)*100;

}

// -------------------------------------------------------
// Heating Model
// -------------------------------------------------------

function updateTransformerHeating(){

    if(breakerClosed){

        transformerThermal.oilTemperature +=

            (transformerThermal.loadPercentage/100)*0.25;

        transformerThermal.windingTemperature +=

            (transformerThermal.loadPercentage/100)*0.35;

        transformerThermal.hotspotTemperature +=

            (transformerThermal.loadPercentage/100)*0.45;

    }

}

// -------------------------------------------------------
// Cooling Model
// -------------------------------------------------------

function updateTransformerCooling(){

    if(

        transformerThermal.loadPercentage<80

    ){

        transformerThermal.coolingState="ONAN";

    }

    else{

        transformerThermal.coolingState="ONAF";

    }

    transformerThermal.oilTemperature=Math.max(

        transformerThermal.ambientTemperature,

        transformerThermal.oilTemperature-0.12

    );

    transformerThermal.windingTemperature=Math.max(

        transformerThermal.ambientTemperature,

        transformerThermal.windingTemperature-0.15

    );

    transformerThermal.hotspotTemperature=Math.max(

        transformerThermal.ambientTemperature,

        transformerThermal.hotspotTemperature-0.18

    );

}

// -------------------------------------------------------
// Thermal Protection
// -------------------------------------------------------

function checkThermalProtection(){

    if(

        transformerThermal.oilTemperature>

        thermalRelay.oilTrip

    ){

        tripBreaker(

            "Transformer Oil Temperature High"

        );

    }

    if(

        transformerThermal.windingTemperature>

        thermalRelay.windingTrip

    ){

        tripBreaker(

            "Transformer Winding Over Temperature"

        );

    }

    if(

        transformerThermal.hotspotTemperature>

        thermalRelay.hotspotTrip

    ){

        tripBreaker(

            "Transformer Hotspot Temperature High"

        );

    }

    if(

        transformerThermal.loadPercentage>

        thermalRelay.overloadLimit

    ){

        tripBreaker(

            "Transformer Overload"

        );

    }

}

// -------------------------------------------------------
// Thermal Logging
// -------------------------------------------------------

function transformerThermalStatus(){

    logProtocol(

`[Transformer Thermal]

Load :

${transformerThermal.loadPercentage.toFixed(1)} %

Oil :

${transformerThermal.oilTemperature.toFixed(1)} °C

Winding :

${transformerThermal.windingTemperature.toFixed(1)} °C

Hotspot :

${transformerThermal.hotspotTemperature.toFixed(1)} °C

Cooling :

${transformerThermal.coolingState}`

    );

}

// -------------------------------------------------------
// Complete Thermal Engine
// -------------------------------------------------------

function transformerThermalEngine(){

    calculateTransformerLoading();

    updateTransformerHeating();

    updateTransformerCooling();

    checkThermalProtection();

    transformerThermalStatus();

}

// -------------------------------------------------------
// Execute Every Second
// -------------------------------------------------------

setInterval(

    transformerThermalEngine,

    1000

);

// =======================================================
// PART 16
// INTELLIGENT CIRCUIT BREAKER
// =======================================================

// -------------------------------------------------------
// Breaker Model
// -------------------------------------------------------

const breaker = {

    state: "CLOSED",

    springCharged: true,

    tripCoilHealthy: true,

    closeCoilHealthy: true,

    operationCounter: 0,

    maintenanceLimit: 1000,

    autoRecloseEnabled: true,

    autoRecloseDelay: 3000,

    lastTripTime: 0,

    healthy: true

};

// -------------------------------------------------------
// Open Breaker
// -------------------------------------------------------

function breakerOpen(reason){

    if(breaker.state==="OPEN")
        return;

    if(!breaker.tripCoilHealthy){

        logAlarm("Trip Coil Failure");

        return;

    }

    breaker.state="OPEN";

    breaker.operationCounter++;

    breaker.lastTripTime=Date.now();

    breaker.springCharged=false;

    breakerClosed=false;

    relayTrip=true;

    updateBreakerGraphics();

    logProtocol(

        "[Breaker] OPEN : "+reason

    );

    logEvent(

        "Circuit Breaker",

        "Opened",

        "Protection"

    );

}

// -------------------------------------------------------
// Close Breaker
// -------------------------------------------------------

function breakerClose(){

    if(breaker.state==="CLOSED")
        return;

    if(!breaker.closeCoilHealthy){

        logAlarm("Close Coil Failure");

        return;

    }

    if(!breaker.springCharged){

        logAlarm("Spring Not Charged");

        return;

    }

    breaker.state="CLOSED";

    breaker.operationCounter++;

    breakerClosed=true;

    relayTrip=false;

    alarmActive=false;

    updateBreakerGraphics();

    logProtocol(

        "[Breaker] CLOSED"

    );

    logEvent(

        "Circuit Breaker",

        "Closed",

        "Operator"

    );

}

// -------------------------------------------------------
// Spring Charging
// -------------------------------------------------------

function chargeSpring(){

    if(

        breaker.springCharged

    )

        return;

    breaker.springCharged=true;

    logProtocol(

        "[Breaker] Spring Charged"

    );

}

// -------------------------------------------------------
// Auto Reclose
// -------------------------------------------------------

function autoReclose(){

    if(

        !breaker.autoRecloseEnabled

    )

        return;

    if(

        breaker.state!=="OPEN"

    )

        return;

    if(

        faultActive

    )

        return;

    if(

        Date.now()

        -

        breaker.lastTripTime

        <

        breaker.autoRecloseDelay

    )

        return;

    breakerClose();

}

// -------------------------------------------------------
// Maintenance Counter
// -------------------------------------------------------

function breakerMaintenance(){

    if(

        breaker.operationCounter

        >

        breaker.maintenanceLimit

    ){

        breaker.healthy=false;

        logAlarm(

            "Breaker Maintenance Required"

        );

    }

}

// -------------------------------------------------------
// Breaker Graphics
// -------------------------------------------------------

function updateBreakerGraphics(){

    if(

        breaker.state==="OPEN"

    ){

        breaker1.classList.remove(

            "breaker-closed"

        );

        breaker2.classList.remove(

            "breaker-closed"

        );

        breaker3.classList.remove(

            "breaker-closed"

        );

        breaker1.classList.add(

            "breaker-open"

        );

        breaker2.classList.add(

            "breaker-open"

        );

        breaker3.classList.add(

            "breaker-open"

        );

    }

    else{

        breaker1.classList.remove(

            "breaker-open"

        );

        breaker2.classList.remove(

            "breaker-open"

        );

        breaker3.classList.remove(

            "breaker-open"

        );

        breaker1.classList.add(

            "breaker-closed"

        );

        breaker2.classList.add(

            "breaker-closed"

        );

        breaker3.classList.add(

            "breaker-closed"

        );

    }

}

// -------------------------------------------------------
// Breaker Monitor
// -------------------------------------------------------

function breakerEngine(){

    chargeSpring();

    autoReclose();

    breakerMaintenance();

}

// -------------------------------------------------------

setInterval(

    breakerEngine,

    1000

);

// =======================================================
// SCADA HISTORIAN
// =======================================================



// =======================================================
// STORE MEASUREMENTS
// =======================================================

function historianRecordMeasurement(){

    HISTORIAN.measurements.push({

        time:now(),

        voltage:measurements.voltage,

        current:measurements.current,

        frequency:measurements.frequency,

        temperature:measurements.temperature,

        power:measurements.power,

        breaker:breakerClosed ? "Closed":"Open",

        fault:faultActive

    });

    if(HISTORIAN.measurements.length>

        HISTORIAN.maxRecords){

        HISTORIAN.measurements.shift();

    }

}

// =======================================================
// STORE ALARMS
// =======================================================

function historianRecordAlarm(alarm){

    HISTORIAN.alarms.push({

        time:new Date().toLocaleTimeString(),

        message:alarm

    });

    if(

        HISTORIAN.alarms.length>

        HISTORIAN.maxRecords

    ){

        HISTORIAN.alarms.shift();

    }

}

// =======================================================
// STORE EVENTS
// =======================================================

function historianRecordEvent(event){

    HISTORIAN.events.push({

        time:new Date().toLocaleTimeString(),

        message:event

    });

    if(

        HISTORIAN.events.length>

        HISTORIAN.maxRecords

    ){

        HISTORIAN.events.shift();

    }

}

// =======================================================
// AUTO RECORD MEASUREMENTS
// =======================================================

setInterval(()=>{

    historianRecordMeasurement();

},1000);

// =======================================================
// PART 18
// CSV EXPORT ENGINE
// =======================================================

// -------------------------------------------------------
// Download Helper
// -------------------------------------------------------

function downloadCSV(filename, content){

    const blob = new Blob(

        [content],

        {

            type:"text/csv;charset=utf-8;"

        }

    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = filename;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);

}

// -------------------------------------------------------
// Export Measurement History
// -------------------------------------------------------

function exportMeasurementsCSV(){

    let csv=

"Timestamp,Voltage,Current,Frequency,Temperature,Power,Breaker,Fault\n";

    HISTORIAN.measurements.forEach(record=>{

        csv +=

`${record.time},
${record.voltage},
${record.current},
${record.frequency},
${record.temperature},
${record.power},
${record.breaker},
${record.fault}\n`;

    });

    downloadCSV(

        "Measurements.csv",

        csv

    );

    logProtocol(

        "[Historian] Measurements Exported"

    );

}

// -------------------------------------------------------
// Export Alarm History
// -------------------------------------------------------

function exportAlarmCSV(){

    let csv=

"Timestamp,Alarm\n";

    HISTORIAN.alarms.forEach(alarm=>{

        csv +=

`${alarm.time},
${alarm.message}\n`;

    });

    downloadCSV(

        "AlarmHistory.csv",

        csv

    );

    logProtocol(

        "[Historian] Alarm History Exported"

    );

}

// -------------------------------------------------------
// Export Event History
// -------------------------------------------------------

function exportEventCSV(){

    let csv=

"Timestamp,Event\n";

    HISTORIAN.events.forEach(event=>{

        csv +=

`${event.time},
${event.message}\n`;

    });

    downloadCSV(

        "EventHistory.csv",

        csv

    );

    logProtocol(

        "[Historian] Event History Exported"

    );

}

// -------------------------------------------------------
// Export Complete Historian
// -------------------------------------------------------

function exportAllHistorian(){

    exportMeasurementsCSV();

    setTimeout(

        exportAlarmCSV,

        500

    );

    setTimeout(

        exportEventCSV,

        1000

    );

}

// =======================================================
// PART 19
// IEC 61850 MMS SERVER
// =======================================================

// -------------------------------------------------------
// MMS SERVER
// -------------------------------------------------------

const mmsServer={

    name:"IEC61850 MMS Server",

    connected:true,

    reportsSent:0,

    client:"SCADA",

    datasets:["Measurements","Breaker","Protection"]

};

// -------------------------------------------------------
// CREATE MMS DATASET
// -------------------------------------------------------

function createMMSDataset(){

    return{

        timestamp:now(),

        voltage:measurements.voltage,

        current:measurements.current,

        frequency:measurements.frequency,

        temperature:measurements.temperature,

        power:measurements.power,

        breaker:breakerClosed,

        relayTrip:relayTrip,

        fault:faultActive

    };

}

// -------------------------------------------------------
// SEND MMS REPORT
// -------------------------------------------------------

function sendMMSReport(){

    if(!communicationHealthy)
        return;

    const report=

        createMMSDataset();

    mmsServer.reportsSent++;

    logProtocol(

`[MMS]

Client :

${mmsServer.client}

Report :

${mmsServer.reportsSent}

Voltage :

${report.voltage.toFixed(2)} V`

    );

}

// -------------------------------------------------------
// MMS STATUS
// -------------------------------------------------------

function mmsStatus(){

    logEvent(

        "MMS Server",

        "Buffered Report",

        "IEC61850"

    );

}

// -------------------------------------------------------
// MMS ENGINE
// -------------------------------------------------------

function mmsEngine(){

    sendMMSReport();

    mmsStatus();

}

setInterval(

    mmsEngine,

    2000

);

// =======================================================
// PART 20
// COMTRADE DISTURBANCE RECORDER
// =======================================================

const disturbanceRecorder = {

    recording:false,

    triggerTime:null,

    records:[],

    maxSamples:500,

    sampleRate:100

};

// -------------------------------------------------------
// Record One Sample
// -------------------------------------------------------

function recordDisturbanceSample(){

    if(!disturbanceRecorder.recording)
        return;

    disturbanceRecorder.records.push({

        time:Date.now(),

        voltage:measurements.voltage,

        current:measurements.current,

        frequency:measurements.frequency,

        temperature:measurements.temperature,

        power:measurements.power,

        breaker:breakerClosed,

        relayTrip:relayTrip,

        fault:faultActive

    });

    if(

        disturbanceRecorder.records.length>

        disturbanceRecorder.maxSamples

    ){

        disturbanceRecorder.records.shift();

    }

}

// -------------------------------------------------------
// Start Recorder
// -------------------------------------------------------

function startDisturbanceRecorder(){

    if(disturbanceRecorder.recording)
        return;

    disturbanceRecorder.recording=true;

    disturbanceRecorder.triggerTime=Date.now();

    disturbanceRecorder.records=[];

    logProtocol(

        "[COMTRADE] Recording Started"

    );

}

// -------------------------------------------------------
// Stop Recorder
// -------------------------------------------------------

function stopDisturbanceRecorder(){

    if(!disturbanceRecorder.recording)
        return;

    disturbanceRecorder.recording=false;

    logProtocol(

        "[COMTRADE] Recording Completed"

    );

}

// -------------------------------------------------------
// Automatic Trigger
// -------------------------------------------------------

function disturbanceRecorderEngine(){

    if(

        faultActive &&

        !disturbanceRecorder.recording

    ){

        startDisturbanceRecorder();

    }

    if(

        disturbanceRecorder.recording

    ){

        recordDisturbanceSample();

    }

    if(

        disturbanceRecorder.recording &&

        !faultActive &&

        disturbanceRecorder.records.length>

        200

    ){

        stopDisturbanceRecorder();

    }

}

setInterval(

    disturbanceRecorderEngine,

    10

);

// -------------------------------------------------------
// Recorder Information
// -------------------------------------------------------

function recorderInfo(){

    console.log(

        "Recorder Samples :",

        disturbanceRecorder.records.length

    );

    console.log(

        "Recording :",

        disturbanceRecorder.recording

    );

}

// -------------------------------------------------------
// Export Disturbance Record
// -------------------------------------------------------

function exportDisturbanceCSV(){

    let csv=

"Time,Voltage,Current,Frequency,Temperature,Power,Breaker,Trip,Fault\n";

    disturbanceRecorder.records.forEach(r=>{

        csv +=

`${r.time},
${r.voltage},
${r.current},
${r.frequency},
${r.temperature},
${r.power},
${r.breaker},
${r.relayTrip},
${r.fault}\n`;

    });

    downloadCSV(

        "DisturbanceRecord.csv",

        csv

    );

    logProtocol(

        "[COMTRADE] Record Exported"

    );

}

// =======================================================
// PART 21
// ENERGY METER
// =======================================================

const energyMeter={

    activePower:0,

    reactivePower:0,

    apparentPower:0,

    powerFactor:0,

    energykWh:0,

    energykVARh:0,

    runtimeHours:0

};

// -------------------------------------------------------
// Active Power
// -------------------------------------------------------

function calculateActivePower(){

    energyMeter.activePower=

        measurements.voltage*

        measurements.current*

        0.95/

        1000;

}

// -------------------------------------------------------
// Apparent Power
// -------------------------------------------------------

function calculateApparentPower(){

    energyMeter.apparentPower=

        measurements.voltage*

        measurements.current/

        1000;

}

// -------------------------------------------------------
// Reactive Power
// -------------------------------------------------------

function calculateReactivePower(){

    const s=

        energyMeter.apparentPower;

    const p=

        energyMeter.activePower;

    energyMeter.reactivePower=

        Math.sqrt(

            Math.max(

                0,

                s*s-p*p

            )

        );

}

// -------------------------------------------------------
// Power Factor
// -------------------------------------------------------

function calculatePowerFactor(){

    if(

        energyMeter.apparentPower===0

    ){

        energyMeter.powerFactor=0;

        return;

    }

    energyMeter.powerFactor=

        energyMeter.activePower/

        energyMeter.apparentPower;

}

// -------------------------------------------------------
// Energy Meter
// -------------------------------------------------------

function calculateEnergy(){

    energyMeter.energykWh +=

        energyMeter.activePower/

        3600/

        10;

    energyMeter.energykVARh +=

        energyMeter.reactivePower/

        3600/

        10;

}

// -------------------------------------------------------
// Energy Engine
// -------------------------------------------------------

function energyMeterEngine(){

    calculateActivePower();

    calculateApparentPower();

    calculateReactivePower();

    calculatePowerFactor();

    calculateEnergy();

}

setInterval(

    energyMeterEngine,

    100

);

// -------------------------------------------------------
// Energy Meter Status
// -------------------------------------------------------

function energyMeterStatus(){

    console.log(

        "kW :",

        energyMeter.activePower.toFixed(2)

    );

    console.log(

        "kVAR :",

        energyMeter.reactivePower.toFixed(2)

    );

    console.log(

        "kVA :",

        energyMeter.apparentPower.toFixed(2)

    );

    console.log(

        "PF :",

        energyMeter.powerFactor.toFixed(2)

    );

    console.log(

        "kWh :",

        energyMeter.energykWh.toFixed(3)

    );

}

setInterval(

    energyMeterStatus,

    10000

);

// =======================================================
// PART 22
// AUTOMATIC VOLTAGE REGULATOR
// =======================================================

const avr={

    enabled:true,

    targetVoltage:220,

    deadBand:2,

    tapPosition:0,

    maxTap:10,

    minTap:-10,

    tapStep:1.25,

    operations:0

};

// -------------------------------------------------------
// Raise Tap
// -------------------------------------------------------

function raiseTap(){

    if(avr.tapPosition>=avr.maxTap)
        return;

    avr.tapPosition++;

    avr.operations++;

    measurements.voltage += avr.tapStep;

    logProtocol(

        "[AVR] Tap Raised"

    );

}

// -------------------------------------------------------
// Lower Tap
// -------------------------------------------------------

function lowerTap(){

    if(avr.tapPosition<=avr.minTap)
        return;

    avr.tapPosition--;

    avr.operations++;

    measurements.voltage -= avr.tapStep;

    logProtocol(

        "[AVR] Tap Lowered"

    );

}

// -------------------------------------------------------
// AVR Logic
// -------------------------------------------------------

function avrController(){

    if(!avr.enabled)
        return;

    if(

        measurements.voltage

        <

        avr.targetVoltage-

        avr.deadBand

    ){

        raiseTap();

    }

    else if(

        measurements.voltage

        >

        avr.targetVoltage+

        avr.deadBand

    ){

        lowerTap();

    }

}

// -------------------------------------------------------
// AVR Engine
// -------------------------------------------------------

function avrEngine(){

    avrController();

}

setInterval(

    avrEngine,

    1000

);

// -------------------------------------------------------
// AVR Status
// -------------------------------------------------------

function avrStatus(){

    console.log(

        "Tap Position :",

        avr.tapPosition

    );

    console.log(

        "Tap Operations :",

        avr.operations

    );

}

setInterval(

    avrStatus,

    10000

);

function raiseTapCommand(){

    raiseTap();

}

function lowerTapCommand(){

    lowerTap();

}

// =======================================================
// PART 23
// ANSI 25 SYNCHRONIZING RELAY
// =======================================================

const syncRelay={

    enabled:true,

    maxVoltageDifference:5,

    maxFrequencyDifference:0.2,

    maxPhaseDifference:10,

    incomingVoltage:220,

    incomingFrequency:50,

    incomingPhase:0,

    busPhase:0,

    synchronized:true

};

// -------------------------------------------------------
// Incoming Source
// -------------------------------------------------------

function updateIncomingSource(){

    syncRelay.incomingVoltage=

        220+random(-3,3);

    syncRelay.incomingFrequency=

        50+random(-0.08,0.08);

    syncRelay.incomingPhase=

        random(0,360);

    syncRelay.busPhase=

        random(0,360);

}

// -------------------------------------------------------
// Synchronism Check
// -------------------------------------------------------

function checkSynchronization(){

    const voltageDifference=

        Math.abs(

            measurements.voltage-

            syncRelay.incomingVoltage

        );

    const frequencyDifference=

        Math.abs(

            measurements.frequency-

            syncRelay.incomingFrequency

        );

    let phaseDifference=

        Math.abs(

            syncRelay.incomingPhase-

            syncRelay.busPhase

        );

    if(phaseDifference>180)

        phaseDifference=360-phaseDifference;

    syncRelay.synchronized=

        voltageDifference<=syncRelay.maxVoltageDifference &&

        frequencyDifference<=syncRelay.maxFrequencyDifference &&

        phaseDifference<=syncRelay.maxPhaseDifference;

}

// -------------------------------------------------------
// Synchronizing Relay Engine
// -------------------------------------------------------

function synchronizingRelayEngine(){

    if(!syncRelay.enabled)
        return;

    updateIncomingSource();

    checkSynchronization();

}

setInterval(

    synchronizingRelayEngine,

    1000

);

// =======================================================
// PART 24
// REAL-TIME OPERATOR DASHBOARD
// =======================================================

const dashboard={

    uptime:0,

    trips:0,

    faults:0,

    breakerOperations:0,

    gooseMessages:0,

    sampledValues:0,

    mmsReports:0

};

function dashboardClock(){

    dashboard.uptime++;

}

function updateDashboard(){

    dashboard.breakerOperations=

        breaker.operationCounter;

    dashboard.gooseMessages=

        goosePublisher.sequenceNumber;

    dashboard.sampledValues=

        MU1.sampleCount;

    dashboard.mmsReports=

        mmsServer.reportsSent;

}

function dashboardStatus(){

    console.clear();

    console.table({

        Voltage:measurements.voltage.toFixed(2),

        Current:measurements.current.toFixed(2),

        Frequency:measurements.frequency.toFixed(2),

        Breaker:breaker.state,

        Trips:dashboard.trips,

        Faults:dashboard.faults,

        GOOSE:dashboard.gooseMessages,

        MMS:dashboard.mmsReports,

        SV:dashboard.sampledValues,

        kWh:energyMeter.energykWh.toFixed(3)

    });

}

function dashboardStatus(){

    console.clear();

    console.table({

        Voltage:measurements.voltage.toFixed(2),

        Current:measurements.current.toFixed(2),

        Frequency:measurements.frequency.toFixed(2),

        Breaker:breaker.state,

        Trips:dashboard.trips,

        Faults:dashboard.faults,

        GOOSE:dashboard.gooseMessages,

        MMS:dashboard.mmsReports,

        SV:dashboard.sampledValues,

        kWh:energyMeter.energykWh.toFixed(3)

    });

}