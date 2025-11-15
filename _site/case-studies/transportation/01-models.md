# Data Models & Relationships

## Core Models

### 1. Transport Request (`transport.request`)

**Purpose:** Main request entity that holds overall trip information

**Key Fields:**
```python
name = fields.Char('Request-ID')  # Auto-generated sequence
request_for = fields.Selection([('ashram_people', 'Ashram People'), ('guest', 'Guest')])
purpose = fields.Char('Purpose')
budget_line_id = fields.Many2one('budget.lines', 'Budget Code')
transport_booking_ids = fields.One2many('transport.booking', 'transport_request_id')
```

**Inherits:**
- `mail.thread` - Chatter/messaging
- `mail.activity.mixin` - Activities/tasks
- `format.address.mixin` - Address formatting
- `image.mixin` - Image handling
- `isha.flow.configuration` - Custom workflow engine

**Computed Fields:**
- `approx_fare` - Based on distance + tariff
- `tariff_rate_id` - Based on distance/duration
- `next_person_to_approve_ids` - Dynamic approver calculation

### 2. Transport Booking (`transport.booking`)

**Purpose:** Individual trip/booking within a request (one request can have multiple bookings)

**Key Fields:**
```python
transport_request_id = fields.Many2one('transport.request')
starting_location_id = fields.Many2one('transport.location')
destination_location_id = fields.Many2one('transport.location')
fleet_vehicle_model_id = fields.Many2one('fleet.vehicle.model')
start_date = fields.Date()
start_time = fields.Float()
approx_distance = fields.Float()
approx_fare = fields.Float()
```

**Relationships:**
- Many2one to Transport Request (parent)
- Many2one to Locations (start/destination)
- Many2one to Vehicle Model
- Many2one to Tariff Rate

### 3. Transport Location (`transport.location`)

**Purpose:** Master data for pickup/drop locations

**Key Fields:**
```python
name = fields.Char('Location Name')
latitude = fields.Float()
longitude = fields.Float()
city_id = fields.Many2one('res.city')
is_city_limit = fields.Boolean()
```

### 4. Supporting Models

**Budget Integration:**
```python
budget_line_id = fields.Many2one('budget.lines')
# Links to accounting budget system
```

**Fleet Integration:**
```python
fleet_vehicle_model_id = fields.Many2one('fleet.vehicle.model')
# Uses Odoo's fleet module
```

**Employee/Driver:**
```python
# Managed by bb_transport_employee module
driver_id = fields.Many2one('hr.employee')
```

## Entity Relationship Diagram

```
┌─────────────────────┐
│  Transport Request  │
│  (Main Entity)      │
│                     │
│  - name             │
│  - request_for      │
│  - purpose          │
│  - budget_line_id   │
│  - stage_id         │
└──────────┬──────────┘
           │
           │ One2many
           │
           ▼
┌─────────────────────┐
│  Transport Booking  │
│  (Trip Details)     │
│                     │
│  - start_location   │───────► Transport Location
│  - dest_location    │───────► Transport Location
│  - vehicle_model    │───────► Fleet Vehicle Model
│  - start_date       │
│  - approx_distance  │
│  - approx_fare      │
└─────────────────────┘
           │
           │ Many2one
           │
           ▼
┌─────────────────────┐
│   Tariff Rate       │
│                     │
│  - rate_per_km      │
│  - min_fare         │
│  - vehicle_type     │
└─────────────────────┘
```

## Recurrent Booking Pattern

For recurring trips (daily/weekly):

```python
recurrent_mode_type = fields.Selection([('day', 'Day'), ('week', 'Week')])
recurrent_start_date = fields.Date()
recurrent_end_date = fields.Date()
week_day_ids = fields.Many2many('week.days')  # For weekly pattern
recurrent_hour_from = fields.Selection()  # Time slots
```

**Logic:** System generates multiple bookings based on recurrence pattern

## Key Relationships Summary

| Model | Relationship | Related Model | Type |
|-------|-------------|---------------|------|
| Transport Request | Has many | Transport Booking | One2many |
| Transport Request | Belongs to | Budget Line | Many2one |
| Transport Request | Has | Stage | Many2one |
| Transport Booking | Belongs to | Transport Request | Many2one |
| Transport Booking | Has | Start Location | Many2one |
| Transport Booking | Has | Destination Location | Many2one |
| Transport Booking | Uses | Vehicle Model | Many2one |
| Transport Booking | Uses | Tariff Rate | Many2one |

## Data Flow

1. **Request Creation** → User creates transport request
2. **Booking Addition** → Add one or more bookings to request
3. **Location Selection** → Choose start/destination from master
4. **Vehicle Selection** → Pick vehicle model
5. **Auto-calculation** → System computes distance, fare, tariff
6. **Approval Routing** → Workflow determines next approver
7. **Booking Confirmation** → Final allocation and notification
