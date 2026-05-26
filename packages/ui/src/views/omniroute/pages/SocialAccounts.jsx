import { useState } from 'react'

import {
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Grid,
    IconButton,
    MenuItem,
    Paper,
    Radio,
    Select,
    Stack,
    Switch,
    Tab,
    Tabs,
    TextField,
    Typography
} from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'
import {
    IconBrandFacebook,
    IconBrandInstagram,
    IconBrandTiktok,
    IconBug,
    IconAdjustmentsHorizontal,
    IconArrowsShuffle,
    IconCoins,
    IconDeviceMobile,
    IconEdit,
    IconEye,
    IconFileText,
    IconMessageCircle,
    IconPencil,
    IconPlus,
    IconPower,
    IconSearch,
    IconShoppingCart,
    IconUserPlus,
    IconVideo,
    IconX
} from '@tabler/icons-react'

const platforms = [
    { value: 'tiktok', label: 'Tiktok', icon: IconBrandTiktok, color: '#00a6ff' },
    { value: 'facebook', label: 'Facebook', icon: IconBrandFacebook, color: '#1877f2' },
    { value: 'instagram', label: 'Instagram', icon: IconBrandInstagram, color: '#e1306c' }
]

const actionGroups = [
    { title: 'Interact', actions: ['Read Notifications', 'Video Random', 'Video Specific', 'Video Keyword', 'Video User', 'Live Random', 'Live Specific'] },
    {
        title: 'Follow & Message',
        actions: ['Follow User', 'Follow User Keyword', 'Follow Back', 'Follow User By Profile', 'Follow User Suggest', 'Message Designated', 'Reply Specific Comment']
    },
    { title: 'Account Functions', actions: ['Earn Money', 'Create Post', 'Update Avatar', 'Change Name', 'Change Bio', 'Public Like', 'Sleep'] }
]

const defaultScripts = [
    { name: 'Default', totalAction: 1, action: 'Video Random' },
    { name: 'Warm account', totalAction: 6, action: 'Read Notifications' }
]

const buttonSx = {
    justifyContent: 'flex-start',
    borderRadius: 1,
    boxShadow: 'none',
    textTransform: 'none',
    minHeight: 38
}

const SocialAccounts = () => {
    const theme = useTheme()
    const [platform, setPlatform] = useState('tiktok')
    const [dialog, setDialog] = useState(null)
    const [selectedAction, setSelectedAction] = useState('Follow User')
    const PlatformIcon = platforms.find((item) => item.value === platform)?.icon || IconBrandTiktok
    const activePlatform = platforms.find((item) => item.value === platform) || platforms[0]
    const configActions = [
        { label: 'General', icon: IconAdjustmentsHorizontal, color: '#2563eb', dialog: 'settings' },
        { label: 'Interaction', icon: IconArrowsShuffle, color: '#0891b2', dialog: 'script' },
        { label: 'Earn Money', icon: IconCoins, color: '#16a34a', dialog: 'earn' },
        { label: 'Register', icon: IconUserPlus, color: '#7c3aed', dialog: 'register' }
    ]
    const statusItems = [
        { icon: PlatformIcon, value: '0', label: activePlatform.label, color: activePlatform.color },
        { icon: IconCoins, value: '0', label: 'Coin Earn', color: '#16a34a' },
        { icon: IconPower, value: '0 / 0', label: 'On / Off', color: '#f59e0b' },
        { icon: IconDeviceMobile, value: '0', label: 'Live', color: '#0ea5e9' },
        { icon: IconBug, value: '0', label: 'Failed', color: '#ef4444' }
    ]

    const openActionForm = (action) => {
        setSelectedAction(action)
        setDialog(action === 'Earn Money' ? 'earn' : 'follow-user')
    }

    return (
        <Stack spacing={2}>
            <Paper elevation={0} sx={{ borderRadius: 1.5, border: `1px solid ${theme.palette.divider}`, bgcolor: theme.palette.background.paper, overflow: 'hidden' }}>
                <Tabs value={platform} onChange={(_, value) => setPlatform(value)} sx={{ minHeight: 46, px: 1, borderBottom: `1px solid ${theme.palette.divider}` }}>
                    {platforms.map((item) => {
                        const Icon = item.icon
                        return (
                            <Tab
                                key={item.value}
                                value={item.value}
                                icon={<Icon size={17} color={item.color} />}
                                iconPosition='start'
                                label={item.label}
                                sx={{ minHeight: 46, px: 2 }}
                            />
                        )
                    })}
                </Tabs>

                <Box sx={{ p: 2 }}>
                    <Grid container spacing={2} alignItems='stretch'>
                        <Grid item xs={12} lg={4}>
                            <Paper variant='outlined' sx={{ p: 1.5, borderRadius: 1.5, height: '100%', bgcolor: theme.palette.background.default }}>
                                <Typography variant='h4' sx={{ mb: 1.5 }}>Configuration</Typography>
                                <Grid container spacing={1}>
                                    {configActions.map((action) => {
                                        const Icon = action.icon
                                        return (
                                            <Grid item xs={12} sm={6} key={action.label}>
                                                <Button
                                                    fullWidth
                                                    variant='outlined'
                                                    startIcon={<Icon size={18} />}
                                                    sx={{
                                                        ...buttonSx,
                                                        color: action.color,
                                                        borderColor: alpha(action.color, 0.65),
                                                        bgcolor: alpha(action.color, theme.palette.mode === 'dark' ? 0.16 : 0.08),
                                                        fontWeight: 700,
                                                        '&:hover': {
                                                            borderColor: action.color,
                                                            bgcolor: alpha(action.color, theme.palette.mode === 'dark' ? 0.24 : 0.14)
                                                        }
                                                    }}
                                                    onClick={() => setDialog(action.dialog)}
                                                >
                                                    {action.label}
                                                </Button>
                                            </Grid>
                                        )
                                    })}
                                </Grid>
                            </Paper>
                        </Grid>

                        <Grid item xs={12} lg={8}>
                            <Paper variant='outlined' sx={{ p: 1.5, borderRadius: 1.5, height: '100%', bgcolor: theme.palette.background.default }}>
                                <Typography variant='h4' sx={{ mb: 1.5 }}>Status</Typography>
                                <Grid container spacing={1}>
                                    {statusItems.map(({ icon: Icon, value, label, color }) => (
                                        <Grid item xs={6} md key={label}>
                                            <Paper variant='outlined' sx={{ p: 1.25, borderRadius: 1, height: '100%', bgcolor: theme.palette.background.paper }}>
                                                <Stack direction='row' spacing={1.25} alignItems='center'>
                                                    <Icon size={25} color={color} stroke={2.25} />
                                                    <Box>
                                                        <Typography variant='h4'>{value}</Typography>
                                                        <Typography variant='caption' color='text.secondary'>{label}</Typography>
                                                    </Box>
                                                </Stack>
                                            </Paper>
                                        </Grid>
                                    ))}
                                </Grid>
                            </Paper>
                        </Grid>
                    </Grid>

                    <Paper
                        variant='outlined'
                        sx={{
                            mt: 2,
                            minHeight: 320,
                            borderRadius: 1.5,
                            display: 'grid',
                            placeItems: 'center',
                            bgcolor: theme.palette.background.default
                        }}
                    >
                        <Stack spacing={1.5} alignItems='center' sx={{ textAlign: 'center', color: 'text.secondary', px: 2 }}>
                            <IconShoppingCart size={42} color='#f59e0b' stroke={2.1} />
                            <Typography variant='h3' color='text.primary'>Service package required</Typography>
                            <Typography sx={{ maxWidth: 520 }}>
                                Buy or activate a social automation package to import accounts, assign devices, and run scripts.
                            </Typography>
                        </Stack>
                    </Paper>
                </Box>
            </Paper>

            <SettingsDialog open={dialog === 'settings'} onClose={() => setDialog(null)} />
            <ScriptDialog open={dialog === 'script'} onClose={() => setDialog(null)} onAdd={() => setDialog('action-list')} />
            <ActionListDialog open={dialog === 'action-list'} onClose={() => setDialog('script')} onPick={openActionForm} />
            <FollowUserDialog open={dialog === 'follow-user'} title={`Add ${selectedAction}`} onClose={() => setDialog('action-list')} />
            <EarnMoneyDialog open={dialog === 'earn'} onClose={() => setDialog(null)} />
            <RegisterDialog open={dialog === 'register'} onClose={() => setDialog(null)} />
        </Stack>
    )
}

const CleanDialogTitle = ({ children, onClose }) => (
    <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1.5 }}>
        <Typography variant='h3'>{children}</Typography>
        <IconButton onClick={onClose} size='small'><IconX size={20} /></IconButton>
    </DialogTitle>
)

const SettingsDialog = ({ open, onClose }) => (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
        <CleanDialogTitle onClose={onClose}>General Settings</CleanDialogTitle>
        <DialogContent dividers>
            <Grid container spacing={2}>
                <Grid item xs={12}><ToggleLine label='Logout after interaction' /></Grid>
                <Grid item xs={12}><ToggleLine label='Turn off account after interaction' checked /></Grid>
                <Grid item xs={12} md={6}><TextField fullWidth size='small' label='Runtime limit (minutes)' defaultValue='300' /></Grid>
                <Grid item xs={12} md={6}><TextField fullWidth size='small' label='Action limit (minutes)' defaultValue='60' /></Grid>
                <Grid item xs={12} md={6}><TextField fullWidth size='small' label='Delay open job from' defaultValue='3' /></Grid>
                <Grid item xs={12} md={6}><TextField fullWidth size='small' label='Delay open job to' defaultValue='5' /></Grid>
                <Grid item xs={12} md={6}><TextField fullWidth size='small' label='Captcha delay' defaultValue='5' /></Grid>
                <Grid item xs={12} md={6}><Select fullWidth size='small' defaultValue='Random'><MenuItem value='Random'>Random action</MenuItem><MenuItem value='Like'>Like first</MenuItem></Select></Grid>
                <Grid item xs={12} md={6}><Select fullWidth size='small' defaultValue='Random'><MenuItem value='Random'>Open link: Random</MenuItem></Select></Grid>
                <Grid item xs={12} md={6}><Select fullWidth size='small' defaultValue='UID|PASS'><MenuItem value='UID|PASS'>UID|PASS</MenuItem><MenuItem value='COOKIE'>Cookie</MenuItem></Select></Grid>
            </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}><Button variant='contained' onClick={onClose}>Save</Button></DialogActions>
    </Dialog>
)

const ToggleLine = ({ label, checked }) => (
    <Stack direction='row' alignItems='center' spacing={1}>
        <Switch size='small' defaultChecked={checked} />
        <Typography>{label}</Typography>
    </Stack>
)

const ScriptDialog = ({ open, onClose, onAdd }) => {
    const theme = useTheme()

    return (
        <Dialog open={open} onClose={onClose} maxWidth='lg' fullWidth>
            <CleanDialogTitle onClose={onClose}>Scripts</CleanDialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2.5}>
                    <Grid item xs={12} md={5}>
                        <Stack direction='row' justifyContent='space-between' sx={{ mb: 1.5 }}>
                            <Button variant='contained' startIcon={<IconPlus size={18} />} onClick={onAdd}>Add</Button>
                            <TextField size='small' placeholder='Search scripts' InputProps={{ endAdornment: <IconSearch size={18} /> }} />
                        </Stack>
                        <ScriptTable rows={defaultScripts} />
                    </Grid>
                    <Grid item xs={12} md={7} sx={{ borderLeft: { md: `1px solid ${theme.palette.divider}` }, pl: { md: 2.5 } }}>
                        <Stack direction='row' justifyContent='space-between' sx={{ mb: 1.5 }}>
                            <Typography variant='h3'>Default script</Typography>
                            <Stack direction='row' spacing={1}>
                                <Button variant='outlined' startIcon={<IconPlus size={18} />} onClick={onAdd}>Action</Button>
                                <Button variant='contained'>Save</Button>
                            </Stack>
                        </Stack>
                        <ScriptTable rows={[{ name: 'Video Random', totalAction: 'Type: default', action: 'Options' }]} compact />
                    </Grid>
                </Grid>
            </DialogContent>
        </Dialog>
    )
}

const ScriptTable = ({ rows, compact }) => {
    const theme = useTheme()

    return (
        <Paper variant='outlined' sx={{ overflow: 'hidden', borderRadius: 1, bgcolor: theme.palette.background.paper }}>
            <Grid container sx={{ bgcolor: theme.palette.action.hover, py: 1.25, fontWeight: 700 }}>
                <Grid item xs={2} sx={{ px: 2 }}>#</Grid>
                <Grid item xs={compact ? 6 : 4}>Name</Grid>
                <Grid item xs={compact ? 2 : 3}>{compact ? 'Meta' : 'Actions'}</Grid>
                <Grid item xs={3}>Options</Grid>
            </Grid>
            {rows.map((row, index) => (
                <Grid
                    container
                    key={row.name}
                    alignItems='center'
                    sx={{
                        py: 1.25,
                        borderTop: `1px solid ${theme.palette.divider}`,
                        bgcolor: index === 0 ? alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.12 : 0.06) : theme.palette.background.paper
                    }}
                >
                    <Grid item xs={2} sx={{ px: 2 }}>{index + (compact ? 0 : 1)}</Grid>
                    <Grid item xs={compact ? 6 : 4}>{row.name}</Grid>
                    <Grid item xs={compact ? 2 : 3}>{row.totalAction}</Grid>
                    <Grid item xs={3}>
                        <Stack direction='row' spacing={0.5}>
                            <IconButton size='small' sx={{ color: '#2563eb' }}><IconEye size={17} /></IconButton>
                            <IconButton size='small' sx={{ color: '#0891b2' }}><IconEdit size={17} /></IconButton>
                            <IconButton size='small' sx={{ color: '#ef4444' }}><IconX size={17} /></IconButton>
                        </Stack>
                    </Grid>
                </Grid>
            ))}
        </Paper>
    )
}

const ActionListDialog = ({ open, onClose, onPick }) => {
    const theme = useTheme()
    const groupTone = {
        Interact: '#2563eb',
        'Follow & Message': '#16a34a',
        'Account Functions': '#7c3aed'
    }

    return (
        <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
            <CleanDialogTitle onClose={onClose}>Script Actions</CleanDialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2}>
                    {actionGroups.map((group) => {
                        const color = groupTone[group.title]
                        return (
                            <Grid item xs={12} md={4} key={group.title}>
                                <Paper variant='outlined' sx={{ borderRadius: 1, overflow: 'hidden', bgcolor: theme.palette.background.paper }}>
                                    <Stack direction='row' spacing={1} alignItems='center' sx={{ p: 1.5, bgcolor: alpha(color, theme.palette.mode === 'dark' ? 0.13 : 0.08), color }}>
                                        {group.title === 'Interact' ? <IconVideo size={19} /> : group.title === 'Follow & Message' ? <IconMessageCircle size={19} /> : <IconFileText size={19} />}
                                        <Typography fontWeight={700}>{group.title}</Typography>
                                    </Stack>
                                    {group.actions.map((action) => (
                                        <Button
                                            key={action}
                                            fullWidth
                                            color='inherit'
                                            sx={{
                                                justifyContent: 'flex-start',
                                                px: 1.5,
                                                py: 1,
                                                borderTop: `1px solid ${theme.palette.divider}`,
                                                borderRadius: 0,
                                                color: theme.palette.text.primary,
                                                '&:hover': { bgcolor: alpha(color, theme.palette.mode === 'dark' ? 0.16 : 0.08) }
                                            }}
                                            onClick={() => onPick(action)}
                                        >
                                            {action}
                                        </Button>
                                    ))}
                                </Paper>
                            </Grid>
                        )
                    })}
                </Grid>
            </DialogContent>
        </Dialog>
    )
}

const FollowUserDialog = ({ open, title, onClose }) => (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
        <CleanDialogTitle onClose={onClose}>{title}</CleanDialogTitle>
        <DialogContent dividers>
            <Stack spacing={2}>
                <TextField size='small' label='Action name' defaultValue={title.replace('Add ', '')} />
                <TextField size='small' multiline minRows={5} label='User list' placeholder={'user_01\nuser_02\n...'} />
                <Grid container spacing={2}>
                    <Grid item xs={12} md={6}><RangeInput label='User count' left='1' right='2' suffix='users' /></Grid>
                    <Grid item xs={12} md={6}><RangeInput label='Delay time' left='3' right='5' suffix='secs' /></Grid>
                </Grid>
                <Stack spacing={1}>
                    <CheckLine label='Exit when follow fails' extra={<TextField size='small' disabled defaultValue='5' sx={{ width: 130 }} />} />
                    <CheckLine label='Open link by search' />
                </Stack>
            </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}><Button onClick={onClose}>Cancel</Button><Button variant='contained' onClick={onClose}>Save</Button></DialogActions>
    </Dialog>
)

const RangeInput = ({ label, left, right, suffix }) => (
    <Stack spacing={0.75}>
        <Typography variant='body2' fontWeight={600}>{label}</Typography>
        <Stack direction='row' spacing={1} alignItems='center'>
            <TextField size='small' defaultValue={left} />
            <Typography>-</Typography>
            <TextField size='small' defaultValue={right} />
            <Typography variant='body2' color='text.secondary'>{suffix}</Typography>
        </Stack>
    </Stack>
)

const CheckLine = ({ label, extra }) => (
    <Stack direction='row' spacing={1} alignItems='center'>
        <Checkbox size='small' />
        <Typography>{label}</Typography>
        {extra}
    </Stack>
)

const EarnMoneyDialog = ({ open, onClose }) => {
    const [mode, setMode] = useState('job')
    return (
        <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
            <CleanDialogTitle onClose={onClose}>Earn Money</CleanDialogTitle>
            <DialogContent dividers>
                <Stack direction='row' spacing={2} sx={{ mb: 2 }}>
                    <Stack direction='row' alignItems='center'><Radio size='small' checked={mode === 'job'} onChange={() => setMode('job')} />Run jobs</Stack>
                    <Stack direction='row' alignItems='center'><Radio size='small' checked={mode === 'farm'} onChange={() => setMode('farm')} />Warm account</Stack>
                </Stack>
                {mode === 'job' ? <EarnJobForm /> : <EarnFarmForm />}
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}><Button variant='contained' disabled>Save</Button></DialogActions>
        </Dialog>
    )
}

const EarnJobForm = () => (
    <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
            <Paper variant='outlined' sx={{ p: 2, borderRadius: 1 }}>
                <Stack spacing={2}>
                    <Stack direction='row' spacing={2}><CheckLine label='TDTT' /><CheckLine label='GoLike' /></Stack>
                    <TextField size='small' label='Token' placeholder='Token' />
                    <Typography variant='body2' color='text.secondary'>web.traodoituongtac.com</Typography>
                    <RangeInput label='Interval between jobs' left='10' right='20' suffix='secs' />
                    <TextField size='small' label='Job waiting time' defaultValue='20 secs' />
                    <TextField size='small' label='Successful job limit' defaultValue='200 jobs' />
                    <TextField size='small' label='Stop after failures' defaultValue='20 jobs' />
                </Stack>
            </Paper>
        </Grid>
        <Grid item xs={12} md={5}>
            <Paper variant='outlined' sx={{ p: 2, borderRadius: 1 }}>
                <Stack spacing={1.25}>
                    <CheckLine label='Surf News Feed after each batch' />
                    <RangeInput label='Jobs per batch' left='5' right='10' suffix='' />
                    <Typography fontWeight={700}>Job types</Typography>
                    {['Like', 'Follow', 'Comment', 'View', 'Share', 'Livestream'].map((item, index) => <CheckLine key={item} label={item} extra={index > 2 ? <Typography color='text.disabled'>disabled</Typography> : null} />)}
                    <Divider />
                    <CheckLine label='Open link by search' />
                </Stack>
            </Paper>
        </Grid>
    </Grid>
)

const EarnFarmForm = () => (
    <Paper variant='outlined' sx={{ p: 2, maxWidth: 520, borderRadius: 1 }}>
        <Stack spacing={2}>
            <RangeInput label='Video watch time' left='1' right='1' suffix='secs/account' />
            <CheckLine label='Like video' />
            <TextField size='small' disabled label='Like video ratio' defaultValue='50%' />
        </Stack>
    </Paper>
)

const RegisterDialog = ({ open, onClose }) => (
    <Dialog open={open} onClose={onClose} maxWidth='lg' fullWidth>
        <CleanDialogTitle onClose={onClose}>Register</CleanDialogTitle>
        <DialogContent dividers>
            <Grid container spacing={2.5}>
                <Grid item xs={12} md={6}>
                    <Fieldset title='General'>
                        <TextField size='small' label='Register accounts' defaultValue='10' />
                        <RangeInput label='Registration delay' left='Time ...' right='Time ...' suffix='secs' />
                        <RangeInput label='Birthdate delay' left='5' right='10' suffix='secs' />
                    </Fieldset>
                    <Fieldset title='Account Info'>
                        <TextField size='small' label='Email domain' />
                        <Stack direction='row' spacing={2}><CheckLine label='Random password' /><TextField size='small' label='Password' defaultValue='Min@123456' /></Stack>
                        <CheckLine label='Set name' extra={<Select size='small' disabled value='vn'><MenuItem value='vn'>Vietnamese name</MenuItem></Select>} />
                        <TextField size='small' label='Gallery' defaultValue='None' />
                        <CheckLine label='Set bio' extra={<Button variant='outlined' startIcon={<IconPencil size={16} />}>Edit</Button>} />
                    </Fieldset>
                </Grid>
                <Grid item xs={12} md={6}>
                    <Fieldset title='Registration Mode'>
                        <Select size='small' defaultValue='Mail domain'><MenuItem value='Mail domain'>Mail domain</MenuItem><MenuItem value='Manual'>Manual</MenuItem></Select>
                    </Fieldset>
                    <Fieldset title='After Register'>
                        {['Verify mail', 'Enable professional mode', 'Delete app data after registration', 'Upload video after registration', 'Earn money'].map((item) => <CheckLine key={item} label={item} />)}
                        <Paper variant='outlined' sx={{ p: 1.5, borderRadius: 1 }}>
                            <Stack direction='row' spacing={2}>
                                <Stack direction='row' alignItems='center'><Radio size='small' defaultChecked />Photo / Video</Stack>
                                <Stack direction='row' alignItems='center'><Radio size='small' />Use avatar photo</Stack>
                            </Stack>
                        </Paper>
                    </Fieldset>
                </Grid>
            </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}><Button variant='contained' onClick={onClose}>Save</Button></DialogActions>
    </Dialog>
)

const Fieldset = ({ title, children }) => (
    <Paper variant='outlined' sx={{ p: 2, mb: 2, borderRadius: 1 }}>
        <Typography variant='h4' sx={{ mb: 1.5 }}>{title}</Typography>
        <Stack spacing={2}>{children}</Stack>
    </Paper>
)

export default SocialAccounts
