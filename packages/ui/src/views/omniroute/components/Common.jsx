import { useMemo, useState } from 'react'

import {
    Box,
    Button,
    IconButton,
    InputAdornment,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography
} from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'
import { IconFile, IconHome, IconRefresh, IconSearch, IconSettings, IconTrash } from '@tabler/icons-react'

export const PageHeader = ({ title, Icon, section }) => {
    const theme = useTheme()

    return (
        <Paper
            elevation={0}
            sx={{
                px: 2,
                py: 1.5,
                mb: 2,
                borderRadius: 1.5,
                border: `1px solid ${theme.palette.divider}`,
                bgcolor: theme.palette.background.paper,
                color: theme.palette.text.primary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}
        >
            <Stack direction='row' alignItems='center' spacing={1.5}>
                <Icon size={22} />
                <Typography variant='h3'>{title}</Typography>
            </Stack>
            <Stack direction='row' spacing={1} alignItems='center' sx={{ color: 'text.secondary' }}>
                <IconHome size={16} />
                {section && (
                    <>
                        <Typography variant='body2'>/</Typography>
                        <Typography variant='body2'>{section}</Typography>
                    </>
                )}
                <Typography variant='body2'>/</Typography>
                <Typography variant='body2'>{title}</Typography>
            </Stack>
        </Paper>
    )
}

export const SearchBox = ({ placeholder, value = '', onChange, sx }) => (
    <TextField
        size='small'
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        sx={{ minWidth: { xs: '100%', md: 280 }, '& .MuiOutlinedInput-root': { borderRadius: 1 }, ...sx }}
        InputProps={{
            endAdornment: (
                <InputAdornment position='end'>
                    <IconSearch size={18} />
                </InputAdornment>
            )
        }}
    />
)

export const MetricCard = ({ label, value, Icon, color = '#4f46e5' }) => {
    const theme = useTheme()

    return (
        <Paper
            elevation={0}
            sx={{
                p: 1.5,
                borderRadius: 1.5,
                border: `1px solid ${alpha(color, theme.palette.mode === 'dark' ? 0.35 : 0.22)}`,
                minWidth: 165,
                bgcolor: alpha(color, theme.palette.mode === 'dark' ? 0.1 : 0.055)
            }}
        >
            <Stack direction='row' spacing={1.5} alignItems='center'>
                <Icon size={26} color={color} stroke={2.2} />
                <Box>
                    <Typography variant='h3' sx={{ lineHeight: 1.1 }}>{value}</Typography>
                    <Typography variant='body2' sx={{ color: theme.palette.text.secondary, fontWeight: 500 }}>{label}</Typography>
                </Box>
            </Stack>
        </Paper>
    )
}

export const RowActions = ({ onSettings }) => (
    <Stack direction='row' spacing={0.5}>
        <Tooltip title='Settings'>
            <IconButton size='small' onClick={onSettings} sx={{ color: '#2563eb' }}>
                <IconSettings size={17} />
            </IconButton>
        </Tooltip>
        <Tooltip title='Refresh'>
            <IconButton size='small' sx={{ color: '#16a34a' }}>
                <IconRefresh size={17} />
            </IconButton>
        </Tooltip>
        <Tooltip title='Delete'>
            <IconButton size='small' sx={{ color: '#ef4444' }}>
                <IconTrash size={17} />
            </IconButton>
        </Tooltip>
    </Stack>
)

export const DataTable = ({ columns, rows, selectable, onSelect }) => {
    const theme = useTheme()
    const [selected, setSelected] = useState([])
    const normalizedRows = useMemo(() => rows || [], [rows])

    const toggleRow = (index) => {
        const next = selected.includes(index) ? selected.filter((item) => item !== index) : [...selected, index]
        setSelected(next)
        onSelect?.(next)
    }

    return (
        <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 1.5, border: `1px solid ${theme.palette.divider}`, overflowX: 'auto', bgcolor: theme.palette.background.paper }}>
            <Table sx={{ minWidth: 920 }}>
                <TableHead>
                    <TableRow sx={{ bgcolor: theme.palette.action.hover }}>
                        {selectable && <TableCell width={48}></TableCell>}
                        {columns.map((column) => (
                            <TableCell key={column} sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{column}</TableCell>
                        ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {normalizedRows.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={columns.length + (selectable ? 1 : 0)} sx={{ height: 220, textAlign: 'center' }}>
                                <Stack alignItems='center' spacing={1} sx={{ color: 'text.secondary' }}>
                                    <IconFile size={42} color={theme.palette.grey[400]} />
                                    <Typography>No data</Typography>
                                </Stack>
                            </TableCell>
                        </TableRow>
                    ) : (
                        normalizedRows.map((row, index) => (
                            <TableRow key={index} hover>
                                {selectable && (
                                    <TableCell>
                                        <Button size='small' variant={selected.includes(index) ? 'contained' : 'outlined'} onClick={() => toggleRow(index)}>
                                            {selected.includes(index) ? 'On' : 'Pick'}
                                        </Button>
                                    </TableCell>
                                )}
                                {row.map((cell, cellIndex) => (
                                    <TableCell key={cellIndex}>{cell}</TableCell>
                                ))}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    )
}
