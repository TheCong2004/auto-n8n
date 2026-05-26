import { Box } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import {
    IconAdjustmentsHorizontal,
    IconApps,
    IconCalendarDollar,
    IconCheck,
    IconCopy,
    IconDeviceMobile,
    IconFolder,
    IconGift,
    IconShoppingCart,
    IconTrophy,
    IconUsers,
    IconWallet
} from '@tabler/icons-react'

import { PageHeader } from './components/Common'
import {
    AccountManager,
    AffiliateMarketing,
    DeviceManagement,
    FileManager,
    Gifts,
    LuckyWheel,
    PackageCenter,
    Recharge,
    RentalStore,
    SynchronousControl,
    WorkflowStore
} from './pages/CorePages'
import SocialAccounts from './pages/SocialAccounts'
import WorkflowBuilder from './pages/WorkflowBuilder'
import WorkflowManager from './pages/WorkflowManager'

const pageMeta = {
    'rental-store': { title: 'Rental Store', icon: IconShoppingCart },
    'device-management': { title: 'Device Management', icon: IconDeviceMobile },
    recharge: { title: 'Recharge', icon: IconWallet },
    'affiliate-marketing': { title: 'Affiliate Marketing', icon: IconUsers },
    gifts: { title: 'Gifts', icon: IconGift },
    'lucky-wheel': { title: 'Lucky Wheel', icon: IconTrophy },
    'workflow-store': { title: 'Workflow Store', icon: IconApps, section: 'Automation' },
    'workflow-manager': { title: 'Workflow Manager', icon: IconAdjustmentsHorizontal, section: 'Automation' },
    'workflow-builder': { title: 'Workflow Builder', icon: IconAdjustmentsHorizontal, section: 'Automation' },
    'synchronous-control': { title: 'Synchronous Control', icon: IconCopy, section: 'Automation' },
    'software-package': { title: 'Software Package', icon: IconCalendarDollar, section: 'Social Automation' },
    'trial-package': { title: 'Trial Package', icon: IconCheck, section: 'Social Automation' },
    'manager-package': { title: 'Manager Package', icon: IconUsers, section: 'Social Automation' },
    'social-accounts': { title: 'Social Accounts', icon: IconUsers, section: 'Social Accounts Automation' },
    'file-manager': { title: 'File Manager', icon: IconFolder, section: 'Automation' },
    'account-manager': { title: 'Account Manager', icon: IconUsers, section: 'Automation' }
}

const pageComponents = {
    'rental-store': RentalStore,
    'device-management': DeviceManagement,
    recharge: Recharge,
    'affiliate-marketing': AffiliateMarketing,
    gifts: Gifts,
    'lucky-wheel': LuckyWheel,
    'workflow-store': WorkflowStore,
    'workflow-manager': WorkflowManager,
    'workflow-builder': WorkflowBuilder,
    'synchronous-control': SynchronousControl,
    'social-accounts': SocialAccounts,
    'file-manager': FileManager,
    'account-manager': AccountManager
}

const OmniRoutePage = ({ page = 'rental-store' }) => {
    const theme = useTheme()
    const meta = pageMeta[page] || pageMeta['rental-store']
    const PageComponent = pageComponents[page]

    return (
        <Box sx={{ p: page === 'workflow-builder' ? 0 : { xs: 1.5, md: 2 }, bgcolor: theme.palette.background.default, minHeight: 'calc(100vh - 64px)' }}>
            {page !== 'workflow-builder' && <PageHeader title={meta.title} Icon={meta.icon} section={meta.section} />}
            {PageComponent ? <PageComponent /> : <PackageCenter page={page} />}
        </Box>
    )
}

export default OmniRoutePage
