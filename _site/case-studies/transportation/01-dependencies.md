# Dependencies Analysis

## Overview

The Transportation module depends on **15 modules**. Let's understand what each provides and why it's needed.

```mermaid
graph TB
    IT[Isha_Transport<br/>Main Module]
    
    subgraph "Odoo Core"
        BASE[base<br/>Core Framework]
        FLEET[fleet<br/>Vehicle Management]
        SMS[sms<br/>SMS Gateway]
        WEB[website<br/>Web Forms]
    end
    
    subgraph "Isha Foundation Core"
        ICD[isha_core_domain<br/>Multi-dept Access]
        IG[Isha_Generic<br/>Common Utils]
        IWU[isha_website_utils<br/>Web Utilities]
        ICS[isha_configuration_set<br/>Config Management]
    end
    
    subgraph "Transportation Specific"
        BBM[bb_masters<br/>Master Data]
        BBR[bb_res_partner_inherit<br/>Partner Extensions]
        BTE[bb_transport_employee<br/>Driver/Staff]
        BBF[bb_fleet_inherit<br/>Fleet Extensions]
        BBB[bb_bookings<br/>Booking Engine]
    end
    
    subgraph "Workflow & Utilities"
        FC[flow_configuration<br/>Custom Workflow]
        SRP[sequence_reset_period<br/>Sequence Reset]
    end
    
    IT --> BASE
    IT --> ICD
    IT --> BBR
    IT --> BBM
    IT --> WEB
    IT --> BTE
    IT --> FLEET
    IT --> SMS
    IT --> BBF
    IT --> FC
    IT --> IG
    IT --> BBB
    IT --> SRP
    IT --> IWU
    IT --> ICS
    
    BBM --> BASE
    BBM --> FLEET
    BBM --> ICD
    BTE --> BBM
    BTE --> BBR
    BBF --> FLEET
    BBF --> BBM
    BBF --> BTE
    BBB --> BBM
    BBB --> BTE
    BBB --> BBF
```

## Dependency Details

### 1. Odoo Core Modules

#### `base` (Required)
**What it provides:**
- Core Odoo framework
- res.partner, res.users, res.company
- Basic models and fields
- Security framework

**Why needed:**
- Foundation for all Odoo modules
- User and company management
- Base security and access control

#### `fleet` (Odoo Standard)
**What it provides:**
- Vehicle management
- Vehicle models and brands
- Vehicle contracts
- Service management
- Odoo log book

**Why needed:**
- Manage transport vehicles
- Track vehicle availability
- Vehicle maintenance scheduling
- Vehicle cost tracking

**Models used:**
```python
fleet.vehicle          # Individual vehicles
fleet.vehicle.model    # Vehicle models (Innova, Tempo Traveller)
fleet.vehicle.brand    # Manufacturers
```

#### `sms` (Odoo Standard)
**What it provides:**
- SMS gateway integration
- SMS templates
- SMS sending functionality

**Why needed:**
- Send booking confirmations
- Driver notifications
- Guest notifications
- Approval alerts

#### `website` (Odoo Standard)
**What it provides:**
- Website builder
- Web forms
- Public pages
- Portal access

**Why needed:**
- Guest booking forms
- Public transport request forms
- Shuttle request forms

---

### 2. Isha Foundation Core Modules

#### `isha_core_domain`
**What it provides:**
- Multi-department access control
- Domain filtering
- Company branch management
- Common Isha utilities

**Why needed:**
- Restrict data by department
- Multi-location support (Coimbatore, USA, etc.)
- Role-based access

**Key features:**
```python
# Domain filtering for multi-dept
domain = [('company_id', 'in', user.company_ids.ids)]
```

#### `Isha_Generic`
**What it provides:**
- Common utilities
- Shared configurations
- Generic helpers

**Why needed:**
- Reusable functions across Isha modules
- Standard configurations

#### `isha_website_utils`
**What it provides:**
- Website form utilities
- Form validation helpers
- Common web assets

**Why needed:**
- Enhanced web forms for guest bookings
- Form validation and error handling

#### `isha_configuration_set`
**What it provides:**
- Configuration management
- Settings storage
- Parameter management

**Why needed:**
- Store transport-specific settings
- Manage approval thresholds
- Configure city limits

---

### 3. Transportation Specific Modules

#### `bb_masters` (Master Data)
**What it provides:**
- **Locations** (transport.location)
- **Tariff rates** (tariff.rate)
- **Week days** (week.days)
- **SMS templates**
- **Approvers configuration**
- **Tags**

**Why needed:**
- Central master data for all transport modules
- Location management with lat/long
- Tariff rate definitions
- Recurring booking patterns

**Key models:**
```python
transport.location     # Pickup/drop locations
tariff.rate           # Pricing rates
week.days             # For recurring bookings
approvers             # Approval hierarchy
```

#### `bb_res_partner_inherit`
**What it provides:**
- Extended res.partner fields
- Guest information
- Contact enhancements

**Why needed:**
- Store guest-specific data
- Enhanced contact management
- Guest booking history

#### `bb_transport_employee`
**What it provides:**
- **Driver management** (transport.employee)
- **Operator management** (transport.operator)
- Driver availability
- Driver assignments

**Why needed:**
- Manage drivers and staff
- Track driver availability
- Assign drivers to bookings

**Key models:**
```python
transport.employee    # Drivers, helpers
transport.operator    # Transport operators
```

#### `bb_fleet_inherit`
**What it provides:**
- Extended fleet.vehicle fields
- Vehicle service tracking
- Fuel management
- Contract management
- Vehicle availability

**Why needed:**
- Enhanced vehicle management
- Track vehicle status
- Service scheduling
- Cost tracking

**Extensions:**
```python
fleet.vehicle         # + availability, status
fleet.service         # + custom service types
fleet.contract        # + rental contracts
```

#### `bb_bookings` (Booking Engine)
**What it provides:**
- **Booking model** (transport.booking)
- Booking workflow
- SMS integration
- Booking reports
- Request templates

**Why needed:**
- Core booking functionality
- Booking lifecycle management
- Communication with guests/drivers

**Key models:**
```python
transport.booking     # Individual bookings
booking.request       # Booking requests
sms.message.status    # SMS tracking
```

---

### 4. Workflow & Utilities

#### `flow_configuration` (Custom Workflow)
**What it provides:**
- Custom workflow engine
- Stage management
- Approval routing
- Dynamic stage transitions

**Why needed:**
- Complex approval workflows
- Multi-level approvals (L1/L2)
- Conditional stage transitions
- Dynamic approver calculation

**Key features:**
```python
# Inherited by transport.request
_inherit = ['isha.flow.configuration']

# Provides:
stage_id              # Current stage
type_id               # Request type
next_stage_ids        # Possible next stages
```

#### `sequence_reset_period`
**What it provides:**
- Sequence reset functionality
- Period-based numbering
- Custom sequence patterns

**Why needed:**
- Reset request numbers yearly/monthly
- Format: TR/2024/001, TR/2024/002

---

## Dependency Chain

```mermaid
graph LR
    subgraph "Level 1: Foundation"
        BASE[base]
        FLEET[fleet]
        SMS[sms]
        WEB[website]
    end
    
    subgraph "Level 2: Core Extensions"
        ICD[isha_core_domain]
        BBR[bb_res_partner_inherit]
    end
    
    subgraph "Level 3: Master Data"
        BBM[bb_masters]
    end
    
    subgraph "Level 4: Specialized"
        BTE[bb_transport_employee]
        BBF[bb_fleet_inherit]
    end
    
    subgraph "Level 5: Booking Engine"
        BBB[bb_bookings]
    end
    
    subgraph "Level 6: Main Module"
        IT[Isha_Transport]
    end
    
    BASE --> ICD
    BASE --> BBR
    BASE --> BBM
    FLEET --> BBM
    ICD --> BBM
    BBM --> BTE
    BBR --> BTE
    BBM --> BBF
    FLEET --> BBF
    BTE --> BBF
    BBM --> BBB
    BTE --> BBB
    BBF --> BBB
    BBB --> IT
```

## What Each Layer Provides

| Layer | Modules | Purpose |
|-------|---------|---------|
| **Foundation** | base, fleet, sms, website | Odoo core functionality |
| **Core Extensions** | isha_core_domain, bb_res_partner_inherit | Multi-dept, partner extensions |
| **Master Data** | bb_masters | Locations, tariffs, templates |
| **Specialized** | bb_transport_employee, bb_fleet_inherit | Drivers, enhanced fleet |
| **Booking Engine** | bb_bookings | Booking management |
| **Main Module** | Isha_Transport | Request management, workflow |

## Key Takeaways

1. **Modular Design**: Each module has a specific responsibility
2. **Reusability**: bb_masters, bb_bookings used by multiple modules
3. **Separation of Concerns**: 
   - Master data (bb_masters)
   - Employee management (bb_transport_employee)
   - Fleet extensions (bb_fleet_inherit)
   - Booking logic (bb_bookings)
   - Request workflow (Isha_Transport)

4. **Dependency Order Matters**: Must install in correct sequence

## Installation Order

```bash
# 1. Odoo core (already installed)
base, fleet, sms, website

# 2. Isha core
isha_core_domain, Isha_Generic, isha_website_utils, isha_configuration_set

# 3. Foundation modules
bb_res_partner_inherit, flow_configuration, sequence_reset_period

# 4. Master data
bb_masters

# 5. Specialized modules
bb_transport_employee, bb_fleet_inherit

# 6. Booking engine
bb_bookings

# 7. Main module
Isha_Transport
```

---

**Next:** [02-models-basic.md](./02-models-basic.md) - Understanding core models
