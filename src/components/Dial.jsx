import { useRef, useCallback, useMemo } from 'react';
import { useGameStore } from '../store/gameStore';

const DIAL_SIZE = 320;
const RADIUS = DIAL_SIZE / 2;
const CENTER_X = RADIUS;
const CENTER_Y = RADIUS;
const STROKE_WIDTH = 38;
const INNER_RADIUS = RADIUS - STROKE_WIDTH;
const NEEDLE_LENGTH = RADIUS - 10;

const BULLSEYE_HALF = 4;
const MIDDLE_HALF = 10;
const OUTER_HALF = 18;

function polarToCartesian(cx, cy, r, angleDeg) {
    const rad = (angleDeg * Math.PI) / 180;
    return {
        x: cx + r * Math.cos(rad),
        y: cy - r * Math.sin(rad),
    };
}

function describeArc(cx, cy, r, startAngle, endAngle) {
    const start = polarToCartesian(cx, cy, r, startAngle);
    const end = polarToCartesian(cx, cy, r, endAngle);
    const sweep = endAngle - startAngle;
    const largeArc = sweep > 180 ? 1 : 0;
    return `M ${end.x} ${end.y} A ${r} ${r} 0 ${largeArc} 1 ${start.x} ${start.y}`;
}

function describeWedge(cx, cy, innerR, outerR, startAngle, endAngle) {
    const outerStart = polarToCartesian(cx, cy, outerR, startAngle);
    const outerEnd = polarToCartesian(cx, cy, outerR, endAngle);
    const innerStart = polarToCartesian(cx, cy, innerR, startAngle);
    const innerEnd = polarToCartesian(cx, cy, innerR, endAngle);
    const sweep = endAngle - startAngle;
    const largeArc = sweep > 180 ? 1 : 0;

    return [
        `M ${outerStart.x} ${outerStart.y}`,
        `A ${outerR} ${outerR} 0 ${largeArc} 0 ${outerEnd.x} ${outerEnd.y}`,
        `L ${innerEnd.x} ${innerEnd.y}`,
        `A ${innerR} ${innerR} 0 ${largeArc} 1 ${innerStart.x} ${innerStart.y}`,
        'Z',
    ].join(' ');
}

function TickMarks({ isDark }) {
    const ticks = [];
    const color = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
    for (let deg = 0; deg <= 180; deg += 6) {
        const isMajor = deg % 30 === 0;
        const outerR = RADIUS - 2;
        const innerR = isMajor ? RADIUS - 14 : RADIUS - 8;
        const start = polarToCartesian(CENTER_X, CENTER_Y, innerR, deg);
        const end = polarToCartesian(CENTER_X, CENTER_Y, outerR, deg);
        ticks.push(
            <line
                key={deg}
                x1={start.x} y1={start.y}
                x2={end.x} y2={end.y}
                stroke={color}
                strokeWidth={isMajor ? 1.5 : 0.5}
            />
        );
    }
    return <>{ticks}</>;
}

export default function Dial() {
    const {
        targetAngle, needleAngle, setNeedleAngle,
        isTargetHidden, hasGuessed, theme,
    } = useGameStore();

    const isDark = theme === 'dark';
    const svgRef = useRef(null);
    const isDragging = useRef(false);

    const zones = useMemo(() => ({
        bullseye: {
            start: Math.max(0, targetAngle - BULLSEYE_HALF),
            end: Math.min(180, targetAngle + BULLSEYE_HALF),
            color: '#5B9E6F',
        },
        middle: {
            start: Math.max(0, targetAngle - MIDDLE_HALF),
            end: Math.min(180, targetAngle + MIDDLE_HALF),
            color: '#C9A84C',
        },
        outer: {
            start: Math.max(0, targetAngle - OUTER_HALF),
            end: Math.min(180, targetAngle + OUTER_HALF),
            color: '#C75B5B',
        },
    }), [targetAngle]);

    const getAngleFromEvent = useCallback((clientX, clientY) => {
        const svg = svgRef.current;
        if (!svg) return needleAngle;
        const rect = svg.getBoundingClientRect();
        const scaleX = DIAL_SIZE / rect.width;
        const scaleY = (RADIUS + 20) / rect.height;
        const x = (clientX - rect.left) * scaleX - CENTER_X;
        const y = (clientY - rect.top) * scaleY - CENTER_Y;
        let angle = Math.atan2(-y, x) * (180 / Math.PI);
        return Math.max(2, Math.min(178, angle));
    }, [needleAngle]);

    const handlePointerDown = useCallback((e) => {
        if (hasGuessed) return;
        e.preventDefault();
        e.target.setPointerCapture?.(e.pointerId);
        isDragging.current = true;
        setNeedleAngle(getAngleFromEvent(e.clientX, e.clientY));
    }, [hasGuessed, getAngleFromEvent, setNeedleAngle]);

    const handlePointerMove = useCallback((e) => {
        if (!isDragging.current || hasGuessed) return;
        e.preventDefault();
        setNeedleAngle(getAngleFromEvent(e.clientX, e.clientY));
    }, [hasGuessed, getAngleFromEvent, setNeedleAngle]);

    const handlePointerUp = useCallback(() => {
        isDragging.current = false;
    }, []);

    const needleTip = polarToCartesian(CENTER_X, CENTER_Y, NEEDLE_LENGTH, needleAngle);
    const needleBase1 = polarToCartesian(CENTER_X, CENTER_Y, 12, needleAngle + 90);
    const needleBase2 = polarToCartesian(CENTER_X, CENTER_Y, 12, needleAngle - 90);

    const outerR = RADIUS - 4;
    const innerR = INNER_RADIUS + 4;

    // Theme-aware colors
    const needleColor = isDark ? '#6C9BCF' : '#4A7FB5';
    const bgGradStart = isDark ? '#22222e' : '#d8d8e0';
    const bgGradEnd = isDark ? '#111118' : '#c0c0cc';
    const pivotFill = isDark ? '#191922' : '#e8e8f0';
    const borderColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
    const baselineColor = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
    const curtainA = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';
    const curtainB = isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)';
    const glowColor = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';

    return (
        <div className="relative w-full flex justify-center" style={{ touchAction: 'none' }}>
            <svg
                ref={svgRef}
                viewBox={`0 0 ${DIAL_SIZE} ${RADIUS + 20}`}
                className="w-full max-w-[340px]"
                style={{ touchAction: 'none', overflow: 'visible' }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
            >
                <defs>
                    <filter id="soft-glow" x="-30%" y="-30%" width="160%" height="160%">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                    <linearGradient id="dial-bg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={bgGradStart} />
                        <stop offset="100%" stopColor={bgGradEnd} />
                    </linearGradient>
                </defs>

                {/* Background arc */}
                <path
                    d={describeArc(CENTER_X, CENTER_Y, RADIUS - STROKE_WIDTH / 2, 0, 180)}
                    fill="none" stroke="url(#dial-bg)" strokeWidth={STROKE_WIDTH} strokeLinecap="round"
                />
                <path
                    d={describeArc(CENTER_X, CENTER_Y, RADIUS - STROKE_WIDTH / 2, 0, 180)}
                    fill="none" stroke={glowColor} strokeWidth={STROKE_WIDTH + 2}
                />

                {/* Target zones */}
                {!isTargetHidden && (
                    <g filter="url(#soft-glow)">
                        <path d={describeWedge(CENTER_X, CENTER_Y, innerR, outerR, zones.outer.start, zones.outer.end)} fill={zones.outer.color} opacity={0.85} />
                        <path d={describeWedge(CENTER_X, CENTER_Y, innerR, outerR, zones.middle.start, zones.middle.end)} fill={zones.middle.color} opacity={0.85} />
                        <path d={describeWedge(CENTER_X, CENTER_Y, innerR, outerR, zones.bullseye.start, zones.bullseye.end)} fill={zones.bullseye.color} opacity={0.9} />
                    </g>
                )}

                {/* Curtain */}
                {isTargetHidden && (
                    <g>
                        {Array.from({ length: 12 }).map((_, i) => {
                            const startDeg = i * 15;
                            const endDeg = startDeg + 15;
                            if (startDeg >= 180) return null;
                            return (
                                <path key={i}
                                    d={describeWedge(CENTER_X, CENTER_Y, innerR, outerR, startDeg, Math.min(endDeg, 180))}
                                    fill={i % 2 === 0 ? curtainA : curtainB}
                                />
                            );
                        })}
                    </g>
                )}

                <TickMarks isDark={isDark} />

                {/* Borders */}
                <path d={describeArc(CENTER_X, CENTER_Y, RADIUS - 2, 0, 180)} fill="none" stroke={borderColor} strokeWidth={1} />
                <path d={describeArc(CENTER_X, CENTER_Y, INNER_RADIUS + 2, 0, 180)} fill="none" stroke={borderColor} strokeWidth={0.5} />

                {/* Baseline */}
                <line x1={0} y1={CENTER_Y} x2={DIAL_SIZE} y2={CENTER_Y} stroke={baselineColor} strokeWidth={1} />

                {/* Needle */}
                <g filter="url(#soft-glow)" style={{ cursor: hasGuessed ? 'default' : 'grab' }}>
                    <polygon
                        points={`${needleTip.x},${needleTip.y} ${needleBase1.x},${needleBase1.y} ${needleBase2.x},${needleBase2.y}`}
                        fill={needleColor} stroke={needleColor} strokeWidth={0.5} opacity={0.9}
                    />
                </g>

                {/* Center pivot */}
                <circle cx={CENTER_X} cy={CENTER_Y} r={8} fill={pivotFill} stroke={needleColor} strokeWidth={2} />
                <circle cx={CENTER_X} cy={CENTER_Y} r={3} fill={needleColor} />
            </svg>
        </div>
    );
}
