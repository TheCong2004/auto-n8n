import { useCallback, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'

import { Box, Button, Divider, GlobalStyles, IconButton, MenuItem, Paper, Select, Stack, Tab, Tabs, TextField, Typography } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import {
    IconArrowBack,
    IconArtboard,
    IconArtboardOff,
    IconClick,
    IconDeviceMobile,
    IconEye,
    IconGripVertical,
    IconHome,
    IconPlayerPlay,
    IconReload,
    IconRoute,
    IconSearch,
    IconDeviceFloppy,
    IconMagnetFilled,
    IconMagnetOff
} from '@tabler/icons-react'
import ReactFlow, { addEdge, Background, BackgroundVariant, Controls, Handle, Position, useEdgesState, useNodesState } from 'reactflow'
import 'reactflow/dist/style.css'
import '@/views/canvas/index.css'

const nodePalette = [
    { type: 'resource', label: 'Resource Status', group: 'General', color: '#38bdf8', icon: IconDeviceMobile },
    { type: 'delay', label: 'Delay', group: 'General', color: '#64748b', icon: IconReload },
    { type: 'request', label: 'HTTP Request', group: 'General', color: '#6366f1', icon: IconRoute },
    { type: 'touch', label: 'Touch', group: 'UI Interaction', color: '#14b8a6', icon: IconClick },
    { type: 'swipe', label: 'Swipe / Scroll', group: 'UI Interaction', color: '#f97316', icon: IconGripVertical },
    { type: 'search', label: 'Image Search', group: 'UI Interaction', color: '#8b5cf6', icon: IconSearch },
    { type: 'text', label: 'Type Text', group: 'UI Interaction', color: '#0ea5e9', icon: IconEye }
]

const initialNodes = [
    { id: 'start', type: 'workflowNode', position: { x: 280, y: 110 }, data: { label: 'Start', tone: 'start' } },
    { id: 'end', type: 'workflowNode', position: { x: 520, y: 110 }, data: { label: 'End', tone: 'end' } },
    { id: 'resource-1', type: 'workflowNode', position: { x: 200, y: 230 }, data: { label: 'Resource Status', tone: 'action' } }
]

const initialEdges = []

const WorkflowBuilder = () => {
    const theme = useTheme()
    const customization = useSelector((state) => state.customization)
    const isDarkMode = customization.isDarkMode
    const navigate = useNavigate()
    const { workflowId } = useParams()
    const wrapperRef = useRef(null)
    const [tab, setTab] = useState('workflow')
    const [device, setDevice] = useState('')
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
    const [selectedNode, setSelectedNode] = useState(null)
    const [isSnappingEnabled, setIsSnappingEnabled] = useState(false)
    const [isBackgroundEnabled, setIsBackgroundEnabled] = useState(true)

    const nodeTypes = useMemo(() => ({ workflowNode: WorkflowNode }), [])
    const title = workflowId === 'new-app' ? 'New App' : workflowId?.replace(/-/g, ' ') || 'Workflow'

    const onConnect = useCallback((params) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)), [setEdges])

    const onDragStart = (event, node) => {
        event.dataTransfer.setData('application/omniroute-workflow', JSON.stringify(node))
        event.dataTransfer.effectAllowed = 'move'
    }

    const onDragOver = (event) => {
        event.preventDefault()
        event.dataTransfer.dropEffect = 'move'
    }

    const onDrop = (event) => {
        event.preventDefault()
        const bounds = wrapperRef.current?.getBoundingClientRect()
        const raw = event.dataTransfer.getData('application/omniroute-workflow')
        if (!raw || !bounds) return

        const item = JSON.parse(raw)
        const id = `${item.type}-${Date.now()}`
        setNodes((nds) =>
            nds.concat({
                id,
                type: 'workflowNode',
                position: { x: event.clientX - bounds.left - 90, y: event.clientY - bounds.top - 30 },
                data: { label: item.label, tone: 'action', color: item.color }
            })
        )
    }

    return (
        <Box sx={{ height: 'calc(100vh - 64px)', bgcolor: theme.palette.background.default, color: theme.palette.text.primary, display: 'flex', flexDirection: 'column' }}>
            <GlobalStyles
                styles={{
                    '.omni-workflow-builder .react-flow__pane': {
                        backgroundColor: isDarkMode ? '#191b1f' : '#ffffff',
                        backgroundImage: isBackgroundEnabled
                            ? `radial-gradient(${isDarkMode ? '#4f5968' : '#c8ced8'} 1px, transparent 1px)`
                            : 'none',
                        backgroundSize: '16px 16px'
                    },
                    '.omni-workflow-builder .react-flow__background': {
                        opacity: isDarkMode ? 0.72 : 0.9
                    },
                    '.omni-workflow-builder .react-flow__background pattern circle': {
                        fill: isDarkMode ? '#566170' : '#c7ced8'
                    },
                    '.omni-workflow-builder .react-flow__attribution': {
                        background: 'transparent',
                        color: isDarkMode ? '#8f98a3' : '#8a8f98'
                    }
                }}
            />
            <Paper elevation={0} sx={{ borderRadius: 0, bgcolor: theme.palette.background.default, color: theme.palette.text.primary, borderBottom: `1px solid ${theme.palette.divider}` }}>
                <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ px: 1.5, py: 1 }}>
                    <Stack direction='row' alignItems='center' spacing={1.5}>
                        <IconButton onClick={() => navigate('/workflow-manager')}><IconArrowBack size={20} /></IconButton>
                        <Box>
                            <Stack direction='row' alignItems='center' spacing={1}>
                                <Typography variant='h3' sx={{ textTransform: 'capitalize' }}>{title}</Typography>
                                <IconButton size='small'><IconRoute size={16} /></IconButton>
                                <Typography variant='caption' sx={{ border: '1px solid #cbd5e1', borderRadius: 999, px: 1 }}>v1.0.0</Typography>
                            </Stack>
                            <Typography variant='caption' color='text.secondary'>Workflow automation builder</Typography>
                        </Box>
                    </Stack>
                    <Select
                        size='small'
                        value={device}
                        onChange={(event) => setDevice(event.target.value)}
                        displayEmpty
                        sx={{ minWidth: 320 }}
                    >
                        <MenuItem value=''>Select a device</MenuItem>
                        <MenuItem value='note8'>Samsung Galaxy Note 8</MenuItem>
                        <MenuItem value='cloud'>Cloud Emulator 8C</MenuItem>
                    </Select>
                    <Stack direction='row' spacing={1}>
                        <Button variant='outlined' startIcon={<IconDeviceFloppy size={18} />}>Save Workflow</Button>
                        <Button variant='contained' color='primary' startIcon={<IconPlayerPlay size={18} />}>Run Workflow</Button>
                    </Stack>
                </Stack>
                <Tabs
                    value={tab}
                    onChange={(_, value) => setTab(value)}
                    sx={{
                        minHeight: 42,
                        px: 1,
                        '& .Mui-selected': { color: theme.palette.primary.main }
                    }}
                >
                    <Tab value='workflow' label='Workflow' sx={{ minHeight: 42 }} />
                    <Tab value='inspector' label='Inspector' sx={{ minHeight: 42 }} />
                </Tabs>
            </Paper>

            {tab === 'workflow' ? (
                <Box sx={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: '258px minmax(0, 1fr)' }}>
                    <Palette onDragStart={onDragStart} isDarkMode={isDarkMode} />
                    <WorkflowCanvas
                        wrapperRef={wrapperRef}
                        theme={theme}
                        isDarkMode={isDarkMode}
                        nodes={nodes}
                        edges={edges}
                        nodeTypes={nodeTypes}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        setSelectedNode={setSelectedNode}
                        onDrop={onDrop}
                        onDragOver={onDragOver}
                        isSnappingEnabled={isSnappingEnabled}
                        setIsSnappingEnabled={setIsSnappingEnabled}
                        isBackgroundEnabled={isBackgroundEnabled}
                        setIsBackgroundEnabled={setIsBackgroundEnabled}
                    />
                </Box>
            ) : (
                <Box sx={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: '340px minmax(420px, 1fr) 360px' }}>
                    <DeviceInspector isDarkMode={isDarkMode} />
                    <DevicePreview isDarkMode={isDarkMode} />
                    <InspectorPanel selectedNode={selectedNode} isDarkMode={isDarkMode} />
                </Box>
            )}
        </Box>
    )
}

const WorkflowCanvas = ({
    wrapperRef,
    theme,
    isDarkMode,
    nodes,
    edges,
    nodeTypes,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setSelectedNode,
    onDrop,
    onDragOver,
    isSnappingEnabled,
    setIsSnappingEnabled,
    isBackgroundEnabled,
    setIsBackgroundEnabled
}) => (
    <Box
        ref={wrapperRef}
        className='omni-workflow-builder'
        sx={{
            position: 'relative',
            minWidth: 0,
            borderLeft: `1px solid ${theme.palette.divider}`,
            bgcolor: isDarkMode ? '#191b1f' : '#ffffff'
        }}
        onDrop={onDrop}
        onDragOver={onDragOver}
    >
        <Paper
            elevation={0}
            sx={{
                position: 'absolute',
                zIndex: 5,
                left: 16,
                top: 16,
                px: 1.5,
                py: 1,
                border: `1px solid ${theme.palette.divider}`,
                bgcolor: theme.palette.background.paper,
                borderRadius: 1
            }}
        >
            <Stack direction='row' spacing={1}>
                <Button size='small' variant='outlined'>Parameters</Button>
                <Button size='small' variant='outlined'>Show Log</Button>
            </Stack>
        </Paper>
        <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_, node) => setSelectedNode(node)}
            fitView
            minZoom={0.1}
            snapGrid={[25, 25]}
            snapToGrid={isSnappingEnabled}
            className='chatflow-canvas'
        >
            <Controls
                className={isDarkMode ? 'dark-mode-controls' : ''}
                style={{
                    display: 'flex',
                    flexDirection: 'row',
                    left: '50%',
                    transform: 'translate(-50%, -50%)'
                }}
            >
                <button
                    className='react-flow__controls-button react-flow__controls-interactive'
                    onClick={() => setIsSnappingEnabled(!isSnappingEnabled)}
                    title='toggle snapping'
                    aria-label='toggle snapping'
                >
                    {isSnappingEnabled ? <IconMagnetFilled /> : <IconMagnetOff />}
                </button>
                <button
                    className='react-flow__controls-button react-flow__controls-interactive'
                    onClick={() => setIsBackgroundEnabled(!isBackgroundEnabled)}
                    title='toggle background'
                    aria-label='toggle background'
                >
                    {isBackgroundEnabled ? <IconArtboard /> : <IconArtboardOff />}
                </button>
            </Controls>
            {isBackgroundEnabled && (
                <Background
                    id='omni-workflow-grid'
                    variant={BackgroundVariant.Dots}
                    color={isDarkMode ? '#566170' : '#c7ced8'}
                    gap={16}
                    size={1.2}
                />
            )}
        </ReactFlow>
    </Box>
)

const WorkflowNode = ({ data }) => {
    const isStart = data.tone === 'start'
    const isEnd = data.tone === 'end'
    const bg = isStart ? '#2f9e44' : isEnd ? '#dc2626' : data.color || '#38bdf8'
    const radius = isStart || isEnd ? '50%' : 1.25
    return (
        <Box sx={{ width: isStart || isEnd ? 68 : 180, height: isStart || isEnd ? 68 : 54, borderRadius: radius, bgcolor: bg, color: 'white', display: 'grid', placeItems: 'center', fontWeight: 700, boxShadow: '0 8px 18px rgba(15,23,42,0.14)' }}>
            <Handle type='target' position={Position.Left} style={{ background: '#22c55e' }} />
            {data.label}
            <Handle type='source' position={Position.Right} style={{ background: '#22c55e' }} />
        </Box>
    )
}

const Palette = ({ onDragStart, isDarkMode }) => {
    const groups = ['General', 'UI Interaction']
    const panelBg = isDarkMode ? '#20242b' : '#ffffff'
    const itemBg = isDarkMode ? '#232830' : '#ffffff'
    const itemHoverBg = isDarkMode ? '#2c333d' : '#f8fafc'
    const textColor = isDarkMode ? '#f8fafc' : '#111827'
    const borderColor = isDarkMode ? '#64748b' : '#cbd5e1'

    return (
        <Paper elevation={0} sx={{ borderRadius: 0, overflowY: 'auto', bgcolor: panelBg, color: textColor }}>
            <Box sx={{ p: 2 }}>
                {groups.map((group) => (
                    <Box key={group} sx={{ mb: 2.5 }}>
                        <Typography fontWeight={700} sx={{ mb: 1 }}>{group}</Typography>
                        <Stack spacing={1}>
                            {nodePalette.filter((item) => item.group === group).map((item) => {
                                const Icon = item.icon
                                return (
                                    <Button
                                        key={item.type}
                                        draggable
                                        onDragStart={(event) => onDragStart(event, item)}
                                        variant='outlined'
                                        startIcon={<Icon size={18} />}
                                        sx={{
                                            justifyContent: 'flex-start',
                                            borderRadius: 1,
                                            py: 1,
                                            color: textColor,
                                            borderColor,
                                            bgcolor: itemBg,
                                            '&:hover': { bgcolor: itemHoverBg, borderColor }
                                        }}
                                    >
                                        {item.label}
                                    </Button>
                                )
                            })}
                        </Stack>
                    </Box>
                ))}
            </Box>
        </Paper>
    )
}

const DeviceInspector = ({ isDarkMode }) => (
    <Paper elevation={0} sx={{ borderRadius: 0, p: 2, overflow: 'auto', bgcolor: isDarkMode ? '#20242b' : '#ffffff', color: isDarkMode ? '#f8fafc' : '#111827', borderRight: `1px solid ${isDarkMode ? '#343b47' : '#dfe5ec'}` }}>
        <Typography fontWeight={700} sx={{ mb: 1.5 }}>Device Inspector</Typography>
        <Stack direction='row' spacing={0.75} sx={{ mb: 2 }}>
            <Button variant='contained' size='small'>Pick</Button>
            <Button variant='outlined' size='small'>Refresh</Button>
            <Button variant='outlined' size='small'>Crop</Button>
        </Stack>
        <Stack spacing={1.25} sx={{ mb: 2 }}>
            <DarkTextField size='small' fullWidth isDarkMode={isDarkMode} />
            <DarkTextField size='small' fullWidth isDarkMode={isDarkMode} />
        </Stack>
        <Paper
            elevation={0}
            sx={{
                p: 1.5,
                borderRadius: 1,
                border: `1px solid ${isDarkMode ? '#394150' : '#dfe5ec'}`,
                bgcolor: isDarkMode ? '#171b22' : '#f8fafc'
            }}
        >
            <Typography variant='body2' color='text.secondary'>No device selected</Typography>
            <Typography variant='caption' color='text.secondary'>Pick a running device to inspect UI nodes.</Typography>
        </Paper>
    </Paper>
)

const DevicePreview = ({ isDarkMode }) => (
    <Box
        sx={{
            minWidth: 0,
            position: 'relative',
            bgcolor: isDarkMode ? '#191b1f' : '#ffffff',
            backgroundImage: `radial-gradient(${isDarkMode ? '#4f5968' : '#c8ced8'} 1px, transparent 1px)`,
            backgroundSize: '16px 16px',
            display: 'grid',
            placeItems: 'center',
            borderRight: `1px solid ${isDarkMode ? '#343b47' : '#dfe5ec'}`
        }}
    >
        <Paper
            elevation={0}
            sx={{
                width: 280,
                height: 560,
                borderRadius: 4,
                border: `1px solid ${isDarkMode ? '#566170' : '#cbd5e1'}`,
                bgcolor: isDarkMode ? '#101317' : '#f8fafc',
                boxShadow: '0 18px 42px rgba(0,0,0,0.22)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
            }}
        >
            <Box sx={{ height: 34, display: 'grid', placeItems: 'center', borderBottom: `1px solid ${isDarkMode ? '#343b47' : '#dfe5ec'}` }}>
                <Box sx={{ width: 64, height: 4, borderRadius: 99, bgcolor: isDarkMode ? '#394150' : '#cbd5e1' }} />
            </Box>
            <Box sx={{ flex: 1, display: 'grid', placeItems: 'center', px: 3, textAlign: 'center' }}>
                <Box>
                    <IconDeviceMobile size={42} color={isDarkMode ? '#94a3b8' : '#64748b'} />
                    <Typography fontWeight={700} sx={{ mt: 1 }}>Device preview</Typography>
                    <Typography variant='body2' color='text.secondary'>Select a device, then pick elements on screen.</Typography>
                </Box>
            </Box>
        </Paper>
    </Box>
)

const InspectorPanel = ({ selectedNode, isDarkMode }) => (
    <Paper elevation={0} sx={{ borderRadius: 0, p: 2, overflow: 'auto', bgcolor: isDarkMode ? '#20242b' : '#ffffff', color: isDarkMode ? '#f8fafc' : '#111827' }}>
        <Typography fontWeight={700} sx={{ mb: 1.5 }}>Element Details</Typography>
        <DarkTextField fullWidth multiline minRows={4} size='small' placeholder='Search by XPath (one per line)' isDarkMode={isDarkMode} InputProps={{ endAdornment: <IconSearch size={18} /> }} />
        <Typography fontWeight={700} sx={{ mt: 2 }}>Selected Prop:</Typography>
        <Typography fontWeight={700}>XPath:</Typography>
        <Divider sx={{ my: 1.5, borderColor: isDarkMode ? '#394150' : '#dfe5ec' }} />
        <Stack direction='row' sx={{ py: 1, borderBottom: `1px solid ${isDarkMode ? '#394150' : '#dfe5ec'}` }}>
            <Typography sx={{ width: '40%', fontWeight: 700 }}>Prop</Typography>
            <Typography sx={{ flex: 1, fontWeight: 700 }}>Value</Typography>
        </Stack>
        <Stack direction='row' sx={{ py: 1.25, borderBottom: `1px solid ${isDarkMode ? '#343b47' : '#eef2f7'}` }}>
            <Typography sx={{ width: '40%' }}>Selected Node</Typography>
            <Typography sx={{ flex: 1 }}>{selectedNode?.data?.label || '-'}</Typography>
        </Stack>
        <Stack direction='row' sx={{ py: 1.25 }}>
            <Typography sx={{ width: '40%' }}>Node ID</Typography>
            <Typography sx={{ flex: 1 }}>{selectedNode?.id || '-'}</Typography>
        </Stack>
    </Paper>
)

const DarkTextField = ({ isDarkMode, ...props }) => (
    <TextField
        {...props}
        sx={{
            '& .MuiOutlinedInput-root': {
                color: isDarkMode ? '#f8fafc' : '#111827',
                bgcolor: isDarkMode ? '#171b22' : '#ffffff',
                '& fieldset': { borderColor: isDarkMode ? '#4b5563' : '#cbd5e1' },
                '&:hover fieldset': { borderColor: isDarkMode ? '#64748b' : '#94a3b8' },
                '&.Mui-focused fieldset': { borderColor: '#38bdf8' }
            },
            '& .MuiInputBase-input::placeholder': { color: '#94a3b8', opacity: 1 },
            ...(props.sx || {})
        }}
    />
)

export default WorkflowBuilder
