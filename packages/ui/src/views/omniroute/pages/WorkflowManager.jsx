import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    IconButton,
    Paper,
    Stack,
    TextField,
    Typography
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { IconPencil, IconPlus, IconTrash, IconX } from '@tabler/icons-react'

const initialWorkflows = [
    { id: 'new-app', name: 'New App', description: 'sd', updatedAt: 'in less than a minute - 25/05/2026', createdAt: 'in less than a minute - 25/05/2026', version: 'v1.0.0' },
    { id: 'tiktok-warmup', name: 'TikTok Warmup', description: 'Open app, scroll feed, like by keyword', updatedAt: '25/05/2026', createdAt: '25/05/2026', version: 'v1.0.1' }
]

const WorkflowManager = () => {
    const theme = useTheme()
    const navigate = useNavigate()
    const [workflows, setWorkflows] = useState(initialWorkflows)
    const [open, setOpen] = useState(false)
    const [draft, setDraft] = useState({ name: 'New App', version: '1.0.0', description: '' })

    const addWorkflow = () => {
        const id = draft.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `workflow-${Date.now()}`
        setWorkflows((current) => [
            {
                id,
                name: draft.name,
                description: draft.description,
                updatedAt: 'in less than a minute - 25/05/2026',
                createdAt: 'in less than a minute - 25/05/2026',
                version: `v${draft.version}`
            },
            ...current
        ])
        setOpen(false)
    }

    return (
        <Stack spacing={2}>
            <Button variant='contained' startIcon={<IconPlus size={18} />} sx={{ width: 'max-content' }} onClick={() => setOpen(true)}>
                Add Workflow
            </Button>

            <Paper
                elevation={0}
                sx={{
                    borderRadius: 1.5,
                    border: `1px solid ${theme.palette.divider}`,
                    overflow: 'hidden',
                    bgcolor: theme.palette.background.paper,
                    color: theme.palette.text.primary
                }}
            >
                <Grid container sx={{ bgcolor: theme.palette.action.hover, borderBottom: `1px solid ${theme.palette.divider}`, fontWeight: 700 }}>
                    <HeaderCell xs={0.7} theme={theme}>No</HeaderCell>
                    <HeaderCell xs={3.2} theme={theme}>Name & Description</HeaderCell>
                    <HeaderCell xs={2.4} theme={theme}>Updated At</HeaderCell>
                    <HeaderCell xs={2.4} theme={theme}>Created At</HeaderCell>
                    <HeaderCell xs={1.4} theme={theme}>Version</HeaderCell>
                    <HeaderCell xs={1.9} theme={theme}>Actions</HeaderCell>
                </Grid>
                {workflows.map((workflow, index) => (
                    <Grid
                        container
                        key={workflow.id}
                        alignItems='center'
                        sx={{
                            borderBottom: index === workflows.length - 1 ? 0 : `1px solid ${theme.palette.divider}`,
                            '&:hover': { bgcolor: theme.palette.action.hover }
                        }}
                    >
                        <BodyCell xs={0.7}>{index + 1}</BodyCell>
                        <BodyCell xs={3.2}>
                            <Typography fontWeight={700}>{workflow.name}</Typography>
                            <Typography variant='body2' color='text.secondary'>{workflow.description || 'No description'}</Typography>
                        </BodyCell>
                        <BodyCell xs={2.4}>{workflow.updatedAt}</BodyCell>
                        <BodyCell xs={2.4}>{workflow.createdAt}</BodyCell>
                        <BodyCell xs={1.4}>{workflow.version}</BodyCell>
                        <BodyCell xs={1.9}>
                            <Stack direction='row' spacing={1}>
                                <Button variant='contained' onClick={() => navigate(`/workflow-manager/${workflow.id}`)}>Open</Button>
                                <IconButton color='error' onClick={() => setWorkflows((current) => current.filter((item) => item.id !== workflow.id))}>
                                    <IconTrash size={18} />
                                </IconButton>
                            </Stack>
                        </BodyCell>
                    </Grid>
                ))}
            </Paper>

            <Dialog open={open} onClose={() => setOpen(false)} maxWidth='sm' fullWidth>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant='h3'>Add New Workflow</Typography>
                    <IconButton size='small' onClick={() => setOpen(false)}><IconX size={20} /></IconButton>
                </DialogTitle>
                <DialogContent dividers>
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                            <TextField fullWidth size='small' label='App name' value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField fullWidth size='small' label='Version' value={draft.version} onChange={(event) => setDraft({ ...draft, version: event.target.value })} />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField fullWidth size='small' multiline minRows={5} label='Description' value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant='contained' onClick={addWorkflow}>Save</Button>
                </DialogActions>
            </Dialog>
        </Stack>
    )
}

const HeaderCell = ({ xs, children, theme }) => (
    <Grid item xs={xs} sx={{ px: 1.25, py: 1.5, borderRight: `1px solid ${theme.palette.divider}`, color: theme.palette.text.primary }}>
        {children}
    </Grid>
)

const BodyCell = ({ xs, children }) => (
    <Grid item xs={xs} sx={{ px: 1.25, py: 1.75, minHeight: 72, display: 'flex', alignItems: 'center' }}>
        <Box sx={{ width: '100%' }}>{children}</Box>
    </Grid>
)

export default WorkflowManager
