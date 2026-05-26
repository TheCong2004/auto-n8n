// assets
import {
    IconList,
    IconUsersGroup,
    IconHierarchy,
    IconBuildingStore,
    IconKey,
    IconTool,
    IconLock,
    IconRobot,
    IconSettings,
    IconVariable,
    IconFiles,
    IconTestPipe,
    IconMicroscope,
    IconDatabase,
    IconChartHistogram,
    IconUserEdit,
    IconFileUpload,
    IconClipboardList,
    IconStack2,
    IconUsers,
    IconLockCheck,
    IconFileDatabase,
    IconShieldLock,
    IconListCheck,
    IconDeviceMobile,
    IconWallet,
    IconAffiliate,
    IconGift,
    IconTrophy,
    IconFileText,
    IconShoppingCart,
    IconClockPlay,
    IconApps,
    IconCopy,
    IconFolder,
    IconUserCog
} from '@tabler/icons-react'

// constant
const icons = {
    IconHierarchy,
    IconUsersGroup,
    IconBuildingStore,
    IconList,
    IconKey,
    IconTool,
    IconLock,
    IconRobot,
    IconSettings,
    IconVariable,
    IconFiles,
    IconTestPipe,
    IconMicroscope,
    IconDatabase,
    IconUserEdit,
    IconChartHistogram,
    IconFileUpload,
    IconClipboardList,
    IconStack2,
    IconUsers,
    IconLockCheck,
    IconFileDatabase,
    IconShieldLock,
    IconListCheck,
    IconDeviceMobile,
    IconWallet,
    IconAffiliate,
    IconGift,
    IconTrophy,
    IconFileText,
    IconShoppingCart,
    IconClockPlay,
    IconApps,
    IconCopy,
    IconFolder,
    IconUserCog
}

// ==============================|| DASHBOARD MENU ITEMS ||============================== //

const dashboard = {
    id: 'dashboard',
    title: '',
    type: 'group',
    children: [
        {
            id: 'primary',
            title: '',
            type: 'group',
            children: [
                {
                    id: 'rental-store',
                    title: 'Rental Store',
                    type: 'item',
                    url: '/rental-store',
                    icon: icons.IconBuildingStore,
                    breadcrumbs: true
                },
                {
                    id: 'device-management',
                    title: 'Device Management',
                    type: 'item',
                    url: '/device-management',
                    icon: icons.IconDeviceMobile,
                    breadcrumbs: true
                },
                {
                    id: 'recharge',
                    title: 'Recharge',
                    type: 'item',
                    url: '/recharge',
                    icon: icons.IconWallet,
                    breadcrumbs: true
                },
                {
                    id: 'affiliate-marketing',
                    title: 'Affiliate Marketing',
                    type: 'item',
                    url: '/affiliate-marketing',
                    icon: icons.IconAffiliate,
                    breadcrumbs: true
                },
                {
                    id: 'gifts',
                    title: 'Gifts',
                    type: 'item',
                    url: '/gifts',
                    icon: icons.IconGift,
                    breadcrumbs: true,
                    chip: {
                        label: 'HOT',
                        color: 'error',
                        size: 'small'
                    }
                },
                {
                    id: 'lucky-wheel',
                    title: 'Lucky Wheel',
                    type: 'item',
                    url: '/lucky-wheel',
                    icon: icons.IconTrophy,
                    breadcrumbs: true,
                    chip: {
                        label: 'HOT',
                        color: 'error',
                        size: 'small'
                    }
                },
                {
                    id: 'document',
                    title: 'Document',
                    type: 'item',
                    url: '/document-stores',
                    icon: icons.IconFileText,
                    breadcrumbs: true
                },
                {
                    id: 'chatflows',
                    title: 'Chatflows',
                    type: 'item',
                    url: '/chatflows',
                    icon: icons.IconHierarchy,
                    breadcrumbs: true,
                    permission: 'chatflows:view'
                },
                {
                    id: 'agentflows',
                    title: 'Agentflows',
                    type: 'item',
                    url: '/agentflows',
                    icon: icons.IconUsersGroup,
                    breadcrumbs: true,
                    permission: 'agentflows:view'
                },
                {
                    id: 'executions',
                    title: 'Executions',
                    type: 'item',
                    url: '/executions',
                    icon: icons.IconListCheck,
                    breadcrumbs: true,
                    permission: 'executions:view'
                },
                {
                    id: 'assistants',
                    title: 'Assistants',
                    type: 'item',
                    url: '/assistants',
                    icon: icons.IconRobot,
                    breadcrumbs: true,
                    permission: 'assistants:view'
                },
                {
                    id: 'marketplaces',
                    title: 'Marketplaces',
                    type: 'item',
                    url: '/marketplaces',
                    icon: icons.IconBuildingStore,
                    breadcrumbs: true,
                    permission: 'templates:marketplace,templates:custom'
                },
                {
                    id: 'tools',
                    title: 'Tools',
                    type: 'item',
                    url: '/tools',
                    icon: icons.IconTool,
                    breadcrumbs: true,
                    permission: 'tools:view'
                },
                {
                    id: 'credentials',
                    title: 'Credentials',
                    type: 'item',
                    url: '/credentials',
                    icon: icons.IconLock,
                    breadcrumbs: true,
                    permission: 'credentials:view'
                },
                {
                    id: 'variables',
                    title: 'Variables',
                    type: 'item',
                    url: '/variables',
                    icon: icons.IconVariable,
                    breadcrumbs: true,
                    permission: 'variables:view'
                },
                {
                    id: 'apikey',
                    title: 'API Keys',
                    type: 'item',
                    url: '/apikey',
                    icon: icons.IconKey,
                    breadcrumbs: true,
                    permission: 'apikeys:view'
                },
                {
                    id: 'document-stores',
                    title: 'Document Stores',
                    type: 'item',
                    url: '/document-stores',
                    icon: icons.IconFiles,
                    breadcrumbs: true,
                    permission: 'documentStores:view'
                }
            ]
        },
        {
            id: 'social-automation',
            title: 'Social Automation',
            type: 'group',
            children: [
                {
                    id: 'software-package',
                    title: 'Software Package',
                    type: 'item',
                    url: '/software-package',
                    icon: icons.IconShoppingCart,
                    breadcrumbs: true
                },
                {
                    id: 'trial-package',
                    title: 'Trial Package',
                    type: 'item',
                    url: '/trial-package',
                    icon: icons.IconGift,
                    breadcrumbs: true,
                    chip: {
                        label: 'HOT',
                        color: 'error',
                        size: 'small'
                    }
                },
                {
                    id: 'manager-package',
                    title: 'Manager Package',
                    type: 'item',
                    url: '/manager-package',
                    icon: icons.IconClockPlay,
                    breadcrumbs: true
                },
                {
                    id: 'social-accounts',
                    title: 'Social Accounts',
                    type: 'item',
                    url: '/social-accounts',
                    icon: icons.IconUsers,
                    breadcrumbs: true
                }
            ]
        },
        {
            id: 'automation',
            title: 'Automation',
            type: 'group',
            children: [
                {
                    id: 'workflow-store',
                    title: 'Workflow Store',
                    type: 'item',
                    url: '/workflow-store',
                    icon: icons.IconApps,
                    breadcrumbs: true
                },
                {
                    id: 'synchronous-control',
                    title: 'Synchronous Control',
                    type: 'item',
                    url: '/synchronous-control',
                    icon: icons.IconCopy,
                    breadcrumbs: true
                },
                {
                    id: 'workflow-manager',
                    title: 'Workflow Manager',
                    type: 'item',
                    url: '/workflow-manager',
                    icon: icons.IconHierarchy,
                    breadcrumbs: true
                },
                {
                    id: 'file-manager',
                    title: 'File Manager',
                    type: 'item',
                    url: '/file-manager',
                    icon: icons.IconFolder,
                    breadcrumbs: true
                },
                {
                    id: 'account-manager',
                    title: 'Account Manager',
                    type: 'item',
                    url: '/account-manager',
                    icon: icons.IconUserCog,
                    breadcrumbs: true
                }
            ]
        },
        {
            id: 'evaluations',
            title: 'Evaluations',
            type: 'group',
            children: [
                {
                    id: 'datasets',
                    title: 'Datasets',
                    type: 'item',
                    url: '/datasets',
                    icon: icons.IconDatabase,
                    breadcrumbs: true,
                    display: 'feat:datasets',
                    permission: 'datasets:view'
                },
                {
                    id: 'evaluators',
                    title: 'Evaluators',
                    type: 'item',
                    url: '/evaluators',
                    icon: icons.IconTestPipe,
                    breadcrumbs: true,
                    display: 'feat:evaluators',
                    permission: 'evaluators:view'
                },
                {
                    id: 'evaluations',
                    title: 'Evaluations',
                    type: 'item',
                    url: '/evaluations',
                    icon: icons.IconChartHistogram,
                    breadcrumbs: true,
                    display: 'feat:evaluations',
                    permission: 'evaluations:view'
                }
            ]
        },
        {
            id: 'management',
            title: 'User & Workspace Management',
            type: 'group',
            children: [
                {
                    id: 'sso',
                    title: 'SSO Config',
                    type: 'item',
                    url: '/sso-config',
                    icon: icons.IconShieldLock,
                    breadcrumbs: true,
                    display: 'feat:sso-config',
                    permission: 'sso:manage'
                },
                {
                    id: 'roles',
                    title: 'Roles',
                    type: 'item',
                    url: '/roles',
                    icon: icons.IconLockCheck,
                    breadcrumbs: true,
                    display: 'feat:roles',
                    permission: 'roles:manage'
                },
                {
                    id: 'users',
                    title: 'Users',
                    type: 'item',
                    url: '/users',
                    icon: icons.IconUsers,
                    breadcrumbs: true,
                    display: 'feat:users',
                    permission: 'users:manage'
                },
                {
                    id: 'workspaces',
                    title: 'Workspaces',
                    type: 'item',
                    url: '/workspaces',
                    icon: icons.IconStack2,
                    breadcrumbs: true,
                    display: 'feat:workspaces',
                    permission: 'workspace:view'
                },
                {
                    id: 'login-activity',
                    title: 'Login Activity',
                    type: 'item',
                    url: '/login-activity',
                    icon: icons.IconClipboardList,
                    breadcrumbs: true,
                    display: 'feat:login-activity',
                    permission: 'loginActivity:view'
                }
            ]
        },
        {
            id: 'others',
            title: 'Others',
            type: 'group',
            children: [
                {
                    id: 'logs',
                    title: 'Logs',
                    type: 'item',
                    url: '/logs',
                    icon: icons.IconList,
                    breadcrumbs: true,
                    display: 'feat:logs',
                    permission: 'logs:view'
                },
                // {
                //     id: 'files',
                //     title: 'Files',
                //     type: 'item',
                //     url: '/files',
                //     icon: icons.IconFileDatabase,
                //     breadcrumbs: true,
                //     display: 'feat:files',
                // },
                {
                    id: 'account',
                    title: 'Account Settings',
                    type: 'item',
                    url: '/account',
                    icon: icons.IconSettings,
                    breadcrumbs: true,
                    display: 'feat:account'
                }
            ]
        }
    ]
}

export default dashboard
