# Transportation Management System - Case Study

## Overview
Enterprise-grade transportation request and booking management system from Isha Foundation's Sulbha platform.

**Module:** `Isha_Transport`  
**Location:** `/ext_addons/transportation/Isha_Transport`  
**Category:** Fleet Management  
**Version:** 18.0.1.0.0  
**Complexity:** Production System (High)

## Study Order

Follow this exact sequence to understand the system from ground up:

```mermaid
graph TD
    A[Dependencies & Setup] --> B[Data Models]
    B --> C[Relationships & ERD]
    C --> D[Business Logic]
    D --> E[Computed Fields]
    E --> F[Workflow & Stages]
    F --> G[Views & UI]
    G --> H[Security & Access]
    H --> I[Integrations]
    I --> J[Advanced Features]
    J --> K[Simplified Version]
```

### Study Path

| Step | Document | What You'll Learn | Time |
|------|----------|-------------------|------|
| 1 | `01-dependencies.md` | Module dependencies, why each is needed | 30 min |
| 2 | `02-models-basic.md` | Core models structure, fields, basic relationships | 45 min |
| 3 | `03-erd-relationships.md` | Complete ERD, all relationships, data flow | 45 min |
| 4 | `04-business-logic.md` | Fare calculation, distance logic, tariff system | 60 min |
| 5 | `05-computed-fields.md` | All computed fields, dependencies, calculations | 45 min |
| 6 | `06-workflow-stages.md` | Approval workflow, stage transitions, routing | 60 min |
| 7 | `07-views-ui.md` | Form views, list views, kanban, search | 45 min |
| 8 | `08-security-access.md` | Groups, rules, record rules, access rights | 30 min |
| 9 | `09-integrations.md` | Google Maps, SMS, Budget, Fleet | 45 min |
| 10 | `10-advanced-features.md` | Recurrent bookings, guest blocking, bulk requests | 45 min |
| 11 | `11-simplified-build.md` | Build basic version step-by-step | 120 min |

**Total Study Time:** ~8 hours

## System Architecture Overview

```mermaid
graph TB
    subgraph "User Interface"
        UI1[Request Form]
        UI2[Booking Form]
        UI3[Approval Dashboard]
    end
    
    subgraph "Core Models"
        M1[Transport Request]
        M2[Transport Booking]
        M3[Transport Location]
    end
    
    subgraph "Business Logic"
        BL1[Fare Calculator]
        BL2[Distance Calculator]
        BL3[Approval Router]
        BL4[Tariff Engine]
    end
    
    subgraph "External Systems"
        EXT1[Google Maps API]
        EXT2[SMS Gateway]
        EXT3[Budget System]
        EXT4[Fleet Management]
    end
    
    UI1 --> M1
    UI2 --> M2
    M1 --> M2
    M2 --> BL1
    M2 --> BL2
    M1 --> BL3
    BL1 --> BL4
    BL2 --> EXT1
    M1 --> EXT2
    M1 --> EXT3
    M2 --> EXT4
```

## Module Dependencies Map

```mermaid
graph LR
    IT[Isha_Transport] --> BASE[base]
    IT --> ICD[isha_core_domain]
    IT --> BBR[bb_res_partner_inherit]
    IT --> BBM[bb_masters]
    IT --> WEB[website]
    IT --> BTE[bb_transport_employee]
    IT --> FLEET[fleet]
    IT --> SMS[sms]
    IT --> BBF[bb_fleet_inherit]
    IT --> FC[flow_configuration]
    IT --> IG[Isha_Generic]
    IT --> BBB[bb_bookings]
    IT --> SRP[sequence_reset_period]
    IT --> IWU[isha_website_utils]
    IT --> ICS[isha_configuration_set]
```

## Key Concepts to Master

### 1. Multi-Model Architecture
- Parent-child relationships (Request → Bookings)
- Master data management (Locations, Tariffs)
- Integration models (Fleet, Budget)

### 2. Dynamic Calculations
- Distance calculation via Google Maps
- Fare calculation based on tariff rates
- City limit vs outstation detection
- Round trip calculations

### 3. Workflow Management
- Stage-based progression
- Multi-level approvals (L1/L2)
- Dynamic approver routing
- Conditional stage transitions

### 4. Recurrent Patterns
- Daily/weekly recurring bookings
- Time slot management
- Bulk booking generation

### 5. Integration Patterns
- REST API calls (Google Maps)
- SMS gateway integration
- Budget system linking
- Fleet module extension

## What Makes This System Complex?

1. **Multiple approval levels** based on conditions (distance, time, date)
2. **Dynamic fare calculation** with multiple variables
3. **Recurrent booking generation** from patterns
4. **Real-time distance calculation** via external API
5. **Multi-tenant support** with company-specific rules
6. **Guest vs Ashram people** different workflows
7. **Budget integration** with accounting system
8. **SMS/Email notifications** at various stages

## Learning Outcomes

After completing this case study, you will understand:

✅ How to build complex multi-model systems  
✅ Implementing approval workflows with dynamic routing  
✅ Integrating external APIs (Google Maps, SMS)  
✅ Building fare/pricing calculation engines  
✅ Managing recurrent scheduling patterns  
✅ Extending existing Odoo modules (Fleet)  
✅ Multi-level security and access control  
✅ Production-grade code organization  

## Prerequisites

Before starting, ensure you understand:
- Basic Odoo models and fields
- Many2one, One2many relationships
- Computed fields with @api.depends
- Basic workflow concepts
- Python basics (loops, conditions, functions)

## Getting Started

1. Read through `01-dependencies.md` to understand what each module provides
2. Follow the study order sequentially
3. Take notes on patterns you see
4. Try to understand WHY decisions were made
5. Build the simplified version in step 11

## Quick Reference

- **Main Model:** `transport.request`
- **Child Model:** `transport.booking`
- **Workflow Engine:** `isha.flow.configuration`
- **Key Computed Field:** `compute_approx_fare()`
- **Integration:** Google Maps for distance calculation

---

**Next:** Start with [01-dependencies.md](./01-dependencies.md)
