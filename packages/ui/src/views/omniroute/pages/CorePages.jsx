import { useState } from 'react'

import {
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    InputAdornment,
    MenuItem,
    Paper,
    Select,
    Stack,
    Tab,
    Tabs,
    TextField,
    Typography
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import {
    IconApps,
    IconBell,
    IconCalendarDollar,
    IconCopy,
    IconDeviceMobile,
    IconGift,
    IconPlayerPause,
    IconPlayerPlay,
    IconPlus,
    IconRefresh,
    IconRotateClockwise,
    IconTrophy,
    IconUsers,
    IconWallet,
    IconX
} from '@tabler/icons-react'

import { accounts, devices, files, packages, products, workflows } from '../data'
import { DataTable, MetricCard, RowActions, SearchBox } from '../components/Common'

export const RentalStore = () => {
    const [period, setPeriod] = useState('Daily')
    const [open, setOpen] = useState(false)

    return (
        <Stack spacing={2.5}>
            <Grid container spacing={2}>
                <Grid item xs={12} md={7}><PromoBanner /></Grid>
                <Grid item xs={12} md={5}>
                    <Stack spacing={2}>
                        <PolicyCard title='Tenant responsibilities' color='#ef4444' />
                        <PolicyCard title='Intended use' color='#2563eb' />
                    </Stack>
                </Grid>
            </Grid>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', md: 'center' }}>
                <SearchBox placeholder='Search devices or package' />
                <Tabs value={period} onChange={(_, value) => setPeriod(value)} sx={{ minHeight: 40 }}>
                    {['Daily', 'Weekly', 'Monthly'].map((item) => <Tab key={item} value={item} label={item} sx={{ minHeight: 40 }} />)}
                </Tabs>
            </Stack>
            <Grid container spacing={2}>
                {products.map((product) => (
                    <Grid item xs={12} md={6} lg={3} key={product.name}>
                        <ProductCard product={product} period={period} onRent={() => setOpen(true)} />
                    </Grid>
                ))}
            </Grid>
            <RentDialog open={open} onClose={() => setOpen(false)} period={period} />
        </Stack>
    )
}

const PromoBanner = () => (
    <Paper elevation={0} sx={{ minHeight: 180, p: 3, borderRadius: 2, overflow: 'hidden', color: 'white', position: 'relative', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 52%, #075985 100%)' }}>
        <Stack spacing={1.5} sx={{ maxWidth: 620, position: 'relative', zIndex: 1 }}>
            <Chip label='Managed device pool' sx={{ width: 'max-content', bgcolor: '#e0f2fe', color: '#075985', fontWeight: 700 }} />
            <Typography variant='h1' sx={{ fontSize: { xs: 26, md: 34 } }}>Cloud phones for automation teams</Typography>
            <Typography sx={{ color: '#dbeafe', maxWidth: 560 }}>Provision Android workspaces, assign proxy profiles, run workflows, and monitor usage from one operational console.</Typography>
            <Stack direction='row' spacing={1}>
                <Button variant='contained'>Create rental</Button>
                <Button variant='outlined' sx={{ color: 'white', borderColor: alpha('#fff', 0.6) }}>View policies</Button>
            </Stack>
        </Stack>
        <Box
            component='img'
            alt='Cloud phone device'
            src='https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=520&q=80'
            sx={{
                position: 'absolute',
                right: 28,
                top: 22,
                width: 190,
                height: 140,
                objectFit: 'cover',
                borderRadius: 2,
                border: '1px solid rgba(255,255,255,0.32)',
                opacity: 0.72,
                display: { xs: 'none', md: 'block' }
            }}
        />
    </Paper>
)

const PolicyCard = ({ title, color }) => (
    <Paper elevation={0} sx={{ p: 2.25, borderRadius: 2, borderLeft: `4px solid ${color}`, minHeight: 82 }}>
        <Typography variant='h4' sx={{ color, mb: 1 }}>{title}</Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.6 }}>Devices are isolated workspaces. Operators own account content, proxy choices, automation settings, and resource usage.</Typography>
    </Paper>
)

const ProductCard = ({ product, period, onRent }) => {
    const price = period === 'Daily' ? product.daily : period === 'Weekly' ? product.weekly : product.monthly
    return (
        <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <Stack spacing={1.5} sx={{ height: '100%' }}>
                <Box sx={{ position: 'relative', borderRadius: 1.5, overflow: 'hidden', bgcolor: 'action.hover', aspectRatio: '4 / 3' }}>
                    <Box
                        component='img'
                        alt={product.name}
                        src={product.image}
                        loading='lazy'
                        sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    <Chip label={product.status} size='small' color='success' sx={{ position: 'absolute', top: 10, left: 10, fontWeight: 700 }} />
                </Box>
                <Box sx={{ flex: 1 }}>
                    <Typography variant='h3' sx={{ mb: 0.75 }}>{product.name}</Typography>
                    <Typography variant='body2' sx={{ color: 'text.secondary' }}>{product.os} workspace for social automation, account care, and scheduled jobs.</Typography>
                </Box>
                <Stack direction='row' justifyContent='space-between' alignItems='center' spacing={1}>
                    <Chip label={product.specs} size='small' variant='outlined' />
                    <Typography variant='h3'>{price}</Typography>
                </Stack>
                <Button variant='contained' startIcon={<IconCalendarDollar size={18} />} onClick={onRent} fullWidth>Rent {period}</Button>
            </Stack>
        </Paper>
    )
}

const RentDialog = ({ open, onClose, period }) => (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
        <DialogTitle>Confirm rental</DialogTitle>
        <DialogContent>
            <Stack spacing={2}>
                <Typography color='text.secondary'>Create a new cloud device with selected package, proxy mode, and automation-ready workspace.</Typography>
                <TextField label='Device name' defaultValue='Automation Phone 01' />
                <Select defaultValue={period}>{['Daily', 'Weekly', 'Monthly'].map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}</Select>
            </Stack>
        </DialogContent>
        <DialogActions><Button onClick={onClose}>Cancel</Button><Button variant='contained' onClick={onClose}>Create rental</Button></DialogActions>
    </Dialog>
)

export const DeviceManagement = () => {
    const [query, setQuery] = useState('')
    const [selected, setSelected] = useState([])
    const filtered = devices.filter((device) => device.name.toLowerCase().includes(query.toLowerCase()))

    return (
        <Stack spacing={2.5}>
            <Grid container spacing={2} alignItems='center'>
                <Grid item xs={12} md={6}>
                    <Stack direction='row' spacing={2} flexWrap='wrap'>
                        <MetricCard label='Devices' value={devices.length} Icon={IconDeviceMobile} color='#2563eb' />
                        <MetricCard label='Online / Offline' value={`${devices.filter((d) => d.online).length}/${devices.filter((d) => !d.online).length}`} Icon={IconBell} color='#16a34a' />
                    </Stack>
                </Grid>
                <Grid item xs={12} md={6}>
                    <Paper elevation={0} sx={{ p: 1.25, borderRadius: 2 }}>
                        <TextField
                            fullWidth
                            size='small'
                            label='Token App'
                            value='min_06d9cbd28aad4a82b'
                            InputProps={{
                                readOnly: true,
                                endAdornment: (
                                    <InputAdornment position='end'>
                                        <Stack direction='row' spacing={0.75} sx={{ color: '#2563eb' }}>
                                            <IconRefresh size={18} />
                                            <IconCopy size={18} />
                                        </Stack>
                                    </InputAdornment>
                                )
                            }}
                        />
                    </Paper>
                </Grid>
            </Grid>
            <Paper elevation={0} sx={{ p: 1.5, borderRadius: 2 }}>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.25} alignItems={{ xs: 'stretch', md: 'center' }} justifyContent='space-between'>
                    <Stack direction='row' spacing={1} flexWrap='wrap'>
                        <Button variant='contained' color='warning' startIcon={<IconRefresh size={18} />}>Refresh</Button>
                        <Button variant='contained' startIcon={<IconApps size={18} />}>Selected: {selected.length}</Button>
                        <Button variant='contained' color='secondary' startIcon={<IconCopy size={18} />}>Synchronous control</Button>
                        <Button variant='contained' color='success' startIcon={<IconCalendarDollar size={18} />}>Renewal</Button>
                    </Stack>
                    <Stack direction='row' spacing={1}>
                        <SearchBox placeholder='Search by name' value={query} onChange={setQuery} />
                        <Button variant='contained' color='error' startIcon={<IconPlayerPause size={18} />}>Pause</Button>
                    </Stack>
                </Stack>
            </Paper>
            <DataTable columns={['Name', 'Serial', 'Action', 'Package', 'Online', 'Proxy Type', 'Proxy', 'Note', 'OS Version']} rows={filtered.map((d) => [d.name, d.serial, <RowActions key={d.id} />, d.package, d.online ? 'Online' : 'Offline', d.proxy, d.proxy === 'None' ? '-' : 'Auto', 'Ready', d.os])} selectable onSelect={setSelected} />
        </Stack>
    )
}

export const Recharge = () => (
    <Grid container spacing={2.5}>
        <Grid item xs={12} md={4.5}>
            <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2 }}>
                <Stack spacing={2}>
                    <Tabs value='Bank'><Tab value='Bank' label='Bank' /><Tab value='Binance' label='Binance' /></Tabs>
                    <Paper variant='outlined' sx={{ p: 2, bgcolor: '#fffbeb', borderColor: '#facc15' }}>
                        <Typography variant='h4' sx={{ mb: 1 }}>Note</Typography>
                        <Typography variant='body2' sx={{ lineHeight: 1.7 }}>Minimum deposit: 20,000 VND. Scan QR or transfer with the generated content. Balance updates automatically after confirmation.</Typography>
                    </Paper>
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={6}><TextField fullWidth label='Account Name' value='thecong2610@gmail.com' /></Grid>
                        <Grid item xs={12} md={6}><TextField fullWidth label='Balance' value='0' /></Grid>
                        <Grid item xs={12} md={6}><TextField fullWidth label='Deposit Amount' defaultValue='20000' /></Grid>
                        <Grid item xs={12} md={6}><TextField fullWidth label='Choose Bank' value='Vietcombank' /></Grid>
                    </Grid>
                    <Button variant='contained' sx={{ alignSelf: 'flex-end' }}>Next</Button>
                </Stack>
            </Paper>
        </Grid>
        <Grid item xs={12} md={7.5}>
            <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2 }}>
                <Stack spacing={2}><Typography variant='h3'>Deposit history</Typography><SearchBox placeholder='Search transaction' /><DataTable columns={['No', 'Transaction', 'Description', 'Amount', 'Balance Before', 'Balance After']} rows={[]} /></Stack>
            </Paper>
        </Grid>
    </Grid>
)

export const AffiliateMarketing = () => (
    <Grid container spacing={2.5}>
        <Grid item xs={12} md={4}>
            <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2 }}>
                <Stack spacing={2}>
                    <Typography variant='h3'>Referral overview</Typography>
                    <MetricCard label='Invited users' value='18' Icon={IconUsers} />
                    <MetricCard label='Pending commission' value='$24.80' Icon={IconWallet} />
                    <TextField label='Referral link' value='https://app.local/ref/thecong2610' InputProps={{ readOnly: true }} />
                    <Button variant='contained' startIcon={<IconCopy size={18} />}>Copy link</Button>
                </Stack>
            </Paper>
        </Grid>
        <Grid item xs={12} md={8}><DataTable columns={['No', 'User', 'Plan', 'Commission', 'Status']} rows={[[1, 'team-alpha@example.com', 'Automation Daily', '$4.90', 'Approved'], [2, 'roblox-lab@example.com', 'Manager Pro', '$19.90', 'Pending']]} /></Grid>
    </Grid>
)

export const Gifts = () => (
    <Grid container spacing={2}>
        {[
            ['Daily check-in', 'Claim device minutes and proxy credit once per day.', 'Claim'],
            ['Trial booster', 'Unlock a temporary workflow slot for testing.', 'Activate'],
            ['Rental coupon', 'Apply a discount to the next cloud phone rental.', 'Use coupon']
        ].map((gift) => (
            <Grid item xs={12} md={4} key={gift[0]}>
                <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2 }}>
                    <Stack spacing={1.5}><IconGift size={30} color='#ea580c' /><Typography variant='h3'>{gift[0]}</Typography><Typography color='text.secondary'>{gift[1]}</Typography><Button variant='contained'>{gift[2]}</Button></Stack>
                </Paper>
            </Grid>
        ))}
    </Grid>
)

export const LuckyWheel = () => (
    <Grid container spacing={2.5}>
        <Grid item xs={12} md={5}><Paper elevation={0} sx={{ p: 3, borderRadius: 2, textAlign: 'center' }}><Box sx={{ width: 260, height: 260, borderRadius: '50%', mx: 'auto', mb: 2, background: 'conic-gradient(#2563eb, #22c55e, #f59e0b, #ef4444, #2563eb)', display: 'grid', placeItems: 'center' }}><Box sx={{ width: 112, height: 112, borderRadius: '50%', bgcolor: 'white', display: 'grid', placeItems: 'center' }}><IconTrophy size={42} /></Box></Box><Button variant='contained' size='large'>Spin now</Button></Paper></Grid>
        <Grid item xs={12} md={7}><DataTable columns={['Prize', 'Value', 'Limit', 'Status']} rows={[['Proxy credit', '$1.00', 'Daily', 'Available'], ['Cloud phone minutes', '120 minutes', 'Weekly', 'Available'], ['Workflow template', 'Premium', 'Monthly', 'Locked']]} /></Grid>
    </Grid>
)

export const WorkflowManager = () => (
    <Stack spacing={2}>
        <Button variant='contained' startIcon={<IconPlus size={18} />} sx={{ width: 'max-content' }}>Add Workflow</Button>
        <DataTable columns={['No', 'Name & Description', 'Updated At', 'Created At', 'Version', 'Actions']} rows={workflows.map((workflow, index) => [index + 1, <Box key={workflow.name}><Typography fontWeight={700}>{workflow.name}</Typography><Typography variant='caption'>{workflow.description}</Typography></Box>, 'Today', 'May 25', workflow.version, <RowActions key={workflow.version} />])} />
    </Stack>
)

export const WorkflowStore = () => (
    <Grid container spacing={2}>
        {workflows.map((workflow) => (
            <Grid item xs={12} md={4} key={workflow.name}>
                <Paper elevation={0} sx={{ p: 2.25, borderRadius: 2, height: '100%' }}>
                    <Stack spacing={1.5}><IconApps size={30} color='#0ea5e9' /><Typography variant='h3'>{workflow.name}</Typography><Typography color='text.secondary'>{workflow.description}</Typography><Stack direction='row' spacing={1}><Chip label={`v${workflow.version}`} size='small' /><Chip label='Ready to install' color='success' size='small' /></Stack><Button variant='contained'>Install workflow</Button></Stack>
                </Paper>
            </Grid>
        ))}
    </Grid>
)

export const SynchronousControl = () => (
    <Stack spacing={2}>
        <Paper elevation={0} sx={{ p: 2, borderRadius: 2 }}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1} justifyContent='space-between'>
                <Stack direction='row' spacing={1}><Button variant='contained' startIcon={<IconPlayerPlay size={18} />}>Start group</Button><Button variant='outlined' startIcon={<IconRotateClockwise size={18} />}>Rotate all</Button><Button variant='outlined' color='error' startIcon={<IconX size={18} />}>Stop all</Button></Stack>
                <SearchBox placeholder='Search device group' />
            </Stack>
        </Paper>
        <DataTable columns={['Group', 'Devices', 'Current Task', 'Progress', 'Status', 'Actions']} rows={[['VN TikTok Batch', '8 devices', 'Warmup rotation', '64%', 'Running', <RowActions key='vn' />], ['Roblox Claim', '4 devices', 'Code campaign', '0%', 'Idle', <RowActions key='rb' />]]} />
    </Stack>
)

export const PackageCenter = ({ page }) => {
    const type = page === 'software-package' ? 'Software' : page === 'trial-package' ? 'Trial' : 'Manager'
    const items = packages.filter((item) => item.type === type || page === 'manager-package')
    return (
        <Grid container spacing={2}>
            {items.map((item) => (
                <Grid item xs={12} md={4} key={item.name}>
                    <Paper elevation={0} sx={{ p: 2.25, borderRadius: 2 }}>
                        <Stack spacing={1.5}><Typography variant='h3'>{item.name}</Typography><Typography color='text.secondary'>Supports {item.devices} devices with scheduled jobs, proxy profile presets, and activity reports.</Typography><Typography variant='h2'>{item.price}</Typography><Chip label={item.status} color={item.status === 'Locked' ? 'default' : 'success'} sx={{ width: 'max-content' }} /><Button variant='contained'>{item.status === 'Locked' ? 'Request access' : 'Activate'}</Button></Stack>
                    </Paper>
                </Grid>
            ))}
        </Grid>
    )
}

export const FileManager = () => <DataTable columns={['File Name', 'Type', 'Size', 'Updated', 'Actions']} rows={files.map((f) => [f.name, f.type, f.size, f.updated, <RowActions key={f.name} />])} />

export const AccountManager = () => <DataTable columns={['Account Group', 'Platform', 'Health', 'Assigned Devices', 'Actions']} rows={accounts.map((a) => [a.name, a.platform, a.status, a.devices, <RowActions key={a.name} />])} />
