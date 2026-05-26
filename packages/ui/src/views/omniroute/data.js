export const devices = [
    { id: 'dv-001', name: 'Galaxy Note 8 - VN', serial: 'SM-N950-01', package: 'Daily', online: true, proxy: 'Residential', os: 'Android 13' },
    { id: 'dv-002', name: 'Galaxy S7 - Game', serial: 'SM-G930-24', package: 'Weekly', online: true, proxy: 'Datacenter', os: 'Android 12' },
    { id: 'dv-003', name: 'Cloud Emulator 8C', serial: 'CLD-8C-09', package: 'Monthly', online: false, proxy: 'None', os: 'Android Random' }
]

export const products = [
    {
        name: 'Samsung Galaxy Note 8',
        specs: '6 GB RAM / 64 GB',
        os: 'Android 13',
        daily: '$0.30',
        weekly: '$1.65',
        monthly: '$6.05',
        status: 'Ready',
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=720&q=80'
    },
    {
        name: 'Samsung Galaxy S7',
        specs: '4 GB RAM / 32 GB',
        os: 'Android 12',
        daily: '$0.29',
        weekly: '$1.55',
        monthly: '$5.70',
        status: 'Ready',
        image: 'https://images.unsplash.com/photo-1512499617640-c2f999098c01?auto=format&fit=crop&w=720&q=80'
    },
    {
        name: 'Cloud Emulator',
        specs: '8 GB RAM / 32 GB',
        os: 'Android Random',
        daily: '$0.43',
        weekly: '$2.35',
        monthly: '$8.64',
        status: 'High capacity',
        image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=720&q=80'
    },
    {
        name: 'Galaxy Note 8 Pro',
        specs: '6 GB RAM / 64 GB',
        os: 'Android 14',
        daily: '$0.43',
        weekly: '$2.35',
        monthly: '$8.64',
        status: 'Beta',
        image: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=720&q=80'
    }
]

export const workflows = [
    { name: 'TikTok Warmup Rotation', description: 'Open app, scroll feed, like by keyword, rotate proxy', version: '1.0.4' },
    { name: 'Facebook Account Care', description: 'Check session, clear cache, post schedule, sync report', version: '2.1.0' },
    { name: 'Roblox Gift Campaign', description: 'Launch cloud phone, claim code, screenshot proof', version: '0.9.8' }
]

export const packages = [
    { name: 'Social Starter', type: 'Trial', devices: 2, price: '$0', status: 'Available' },
    { name: 'Automation Daily', type: 'Software', devices: 10, price: '$9.90', status: 'Active' },
    { name: 'Manager Pro', type: 'Manager', devices: 50, price: '$39.00', status: 'Locked' }
]

export const files = [
    { name: 'account-import.csv', type: 'CSV', size: '24 KB', updated: 'Today' },
    { name: 'proxy-list.txt', type: 'TXT', size: '8 KB', updated: 'Yesterday' },
    { name: 'workflow-backup.json', type: 'JSON', size: '82 KB', updated: 'May 25' }
]

export const accounts = [
    { name: 'tiktok_batch_01', platform: 'TikTok', status: 'Healthy', devices: 8 },
    { name: 'facebook_farm_vn', platform: 'Facebook', status: 'Needs review', devices: 4 },
    { name: 'roblox_events', platform: 'Roblox', status: 'Healthy', devices: 12 }
]
