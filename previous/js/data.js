/* ==========================================================================
   SIEME BEE ERP — Single Source of Truth Store & Indian Format Helpers
   Exact data aligned with all 11 Figma ADMIN screens
   ========================================================================== */
(function () {
  window.SB = window.SB || {};

  function formatINR(value) {
    const num = Math.round(Number(value) || 0);
    const sign = num < 0 ? '-' : '';
    return `${sign}₹${Math.abs(num).toLocaleString('en-IN')}`;
  }

  function formatCr(value) {
    return `₹${Number(value).toFixed(2)} Cr`;
  }

  function formatL(value) {
    return `₹${Number(value).toFixed(2)} L`;
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function currentTimeHHMM() {
    try {
      return new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Kolkata'
      });
    } catch {
      return '10:56';
    }
  }

  const store = {
    company: 'Workflow Tech Company',
    user: { name: 'Executive Management', role: 'CEO', initials: 'EM' },
    period: 'month',
    lastUpdated: '10:56',
    mrpCoverage: 88,
    mrpRunId: 'MRP-20261222-001',
    simulateError: false,

    // Stock Value (₹12.48 Cr = 4.74 + 3.99 + 2.25 + 1.50)
    stock: {
      totalCr: 12.48,
      activeItems: 612,
      changePct: 5.8,
      accuracyPct: 98.5,
      lastCountDate: '18 Nov',
      lastCountDelta: -14200,
      over90DaysCr: 0.97,
      over90DaysPct: 7.8,
      categories: [
        { key: 'raw', label: 'Raw material', cr: 4.74, pct: 38, color: '#0B6B5A' },
        { key: 'finished', label: 'Finished pumps', cr: 3.99, pct: 32, color: '#113DBB' },
        { key: 'components', label: 'Components', cr: 2.25, pct: 18, color: '#F36F0B' },
        { key: 'others', label: 'Others', cr: 1.50, pct: 12, color: '#475569' }
      ],
      warehouses: [
        { name: 'Main (Z1)', code: 'Z1 Main', sharePct: 32, cr: 3.99, age30: 54, age60: 24, age90: 14, ageOver: 8, overCr: 0.32 },
        { name: 'Plant (Z2)', code: 'Z2 Plant', sharePct: 40, cr: 4.99, age30: 62, age60: 21, age90: 11, ageOver: 6, overCr: 0.30 },
        { name: 'Regional (Z3)', code: 'Z3 Regional', sharePct: 28, cr: 3.50, age30: 48, age60: 26, age90: 16, ageOver: 10, overCr: 0.35 }
      ],
      purposes: [
        { label: 'Available', pct: 45, color: '#0B6B5A' },
        { label: 'Allocated to production', pct: 35, color: '#113DBB' },
        { label: 'Reserved for dispatch', pct: 20, color: '#475569' }
      ],
      lowStock: [
        { code: '6205-2RS', name: 'Bearings (6205-2RS)', stock: 8, min: 50, warehouse: 'Plant warehouse', badge: 'Blocks 3 orders', tone: 'red' },
        { code: 'SEAL-32', name: 'Mechanical seals (32 mm)', stock: 14, min: 40, warehouse: 'Main warehouse', badge: 'Low', tone: 'amber' },
        { code: '1530-GK', name: 'Viton gaskets (1530-GK)', stock: 5, min: 60, warehouse: 'Main warehouse', badge: 'Low', tone: 'amber' }
      ],
      purchaseRequests: [
        { id: 'PR-2026-312', item: 'Mechanical seals 32 mm', qty: '120 nos', raisedBy: 'Karthik S., Stores · 24 Nov', status: 'Awaiting purchase review' },
        { id: 'PR-2026-318', item: 'Bearings 6205-2RS', qty: '200 nos', raisedBy: 'Karthik S., Stores · 25 Nov', status: 'Awaiting purchase review' },
        { id: 'PR-2026-321', item: 'Viton gaskets 1530-GK', qty: '150 nos', raisedBy: 'Karthik S., Stores · 25 Nov', status: 'Awaiting purchase review' }
      ]
    },

    // Period-aware KPI variations (Month matches Figma 1:1)
    periodData: {
      week: {
        label: 'Showing 19–25 Nov 2026',
        pumps: 16, pumpsTrend: '8.2% vs last wk', ordersOnTimePct: 67, delayed: 2,
        poOpen: 30, poOverdue: 14,
        ppvPlan: 3.5, ppvSpent: 19.40, ppvPlanTotal: 24.50, ppvSaved: 5.10, ppvPct: '20% below plan', ppvRange: 'Last 7 days, 19–25 Nov',
        ppvSeries: [
          { label: '19', val: 2.3 }, { label: '20', val: 2.5 }, { label: '21', val: 2.8 },
          { label: '22', val: 2.7 }, { label: '23', val: 2.9 }, { label: '24', val: 2.8 },
          { label: '25 Nov', val: 3.4, over: false }
        ]
      },
      month: {
        label: 'Showing Nov 2026',
        pumps: 58, pumpsTrend: '6.1% vs Oct', ordersOnTimePct: 60, delayed: 4,
        poOpen: 30, poOverdue: 14,
        ppvPlan: 3.5, ppvSpent: 21.56, ppvPlanTotal: 24.50, ppvSaved: 2.94, ppvPct: '12% below plan', ppvRange: 'Last 7 days, 19–25 Nov',
        ppvSeries: [
          { label: '19', val: 2.6 }, { label: '20', val: 2.9 }, { label: '21', val: 3.0 },
          { label: '22', val: 3.1 }, { label: '23', val: 3.2 }, { label: '24', val: 3.2 },
          { label: '25 Nov', val: 3.56, over: true }
        ]
      },
      year: {
        label: 'Showing FY 2026',
        pumps: 648, pumpsTrend: '14.0% vs FY25', ordersOnTimePct: 68, delayed: 14,
        poOpen: 30, poOverdue: 14,
        ppvPlan: 3.5, ppvSpent: 21.85, ppvPlanTotal: 24.50, ppvSaved: 2.65, ppvPct: '10.8% below plan', ppvRange: 'Daily average by quarter, FY 2026',
        ppvSeries: [
          { label: 'Q1', val: 3.1 }, { label: 'Q2', val: 3.3 }, { label: 'Q3', val: 3.2 },
          { label: 'Q4', val: 3.58, over: true }
        ]
      }
    },

    // Approvals Queue — exact Figma counts on Items tab: Pending 4, Approved 4, Inactive 0, Obsolete 1
    approvals: [
      {
        id: 'FT-1115T-MOT', tab: 'items', status: 'pending',
        title: 'Motor Assembly', subtitle: 'Component · Electrical · Nos · Buy',
        reasonTag: 'New item', reasonTone: 'info',
        submittedBy: 'Rajesh Sharma', submittedFull: 'Rajesh Sharma, Engineering', date: '03 Nov 2026',
        type: 'Component · Electrical', unitSource: 'Nos · Buy from supplier',
        qcRule: 'Required. Counted by quantity only, no serial numbers',
        whyHere: 'New item, no earlier version', usedIn: '2 bills of materials',
        checks: ['Specification sheet attached', 'Quality rule set (quantity only)', 'Unit of measure and buy route filled in']
      },
      {
        id: 'FT-CA105-MOT', tab: 'items', status: 'pending',
        title: 'Motor Assembly', subtitle: 'Component · Electrical · Nos · Buy',
        reasonTag: 'New item', reasonTone: 'info',
        submittedBy: 'Rajesh Sharma', submittedFull: 'Rajesh Sharma, Engineering', date: '03 Nov 2026',
        type: 'Component · Electrical', unitSource: 'Nos · Buy from supplier',
        qcRule: 'Required. Counted by quantity only, no serial numbers',
        whyHere: 'New item for KORVA-MONO-50 line', usedIn: '1 bill of materials',
        checks: ['Specification sheet attached', 'Quality rule set (quantity only)', 'Vendor quote verified']
      },
      {
        id: 'FT-WRA-MOT', tab: 'items', status: 'pending',
        title: 'Motor Assembly', subtitle: 'Component · Electrical · Nos · Buy',
        reasonTag: 'Spec changed (rev B)', reasonTone: 'amber',
        submittedBy: 'Rajesh Sharma', submittedFull: 'Rajesh Sharma, Engineering', date: '03 Nov 2026',
        type: 'Component · Electrical', unitSource: 'Nos · Buy from supplier',
        qcRule: 'Required. Thermal rating updated to Class F',
        whyHere: 'Revision B changes insulation class', usedIn: '3 bills of materials',
        checks: ['Revision diff PDF attached', 'Engineering sign-off completed', 'Existing stock impact checked']
      },
      {
        id: 'FT-FSCMPS-STA', tab: 'items', status: 'pending',
        title: 'Stator Assembly', subtitle: 'Component · Electrical · Nos · Buy',
        reasonTag: 'New item', reasonTone: 'info',
        submittedBy: 'Rajesh Sharma', submittedFull: 'Rajesh Sharma, Engineering', date: '03 Nov 2026',
        type: 'Component · Electrical', unitSource: 'Nos · Buy from supplier',
        qcRule: 'Required. Copper winding resistance test',
        whyHere: 'New stator variant for high-head series', usedIn: '2 bills of materials',
        checks: ['Winding spec attached', 'Quality rule set (lot test)', 'HSN & tax code verified']
      },
      // 4 Approved items
      {
        id: 'FT-1114-MOT', tab: 'items', status: 'approved',
        title: '3 HP Copper Motor', subtitle: 'Component · Electrical · Nos · Buy',
        reasonTag: 'Approved', reasonTone: 'green',
        submittedBy: 'Rajesh Sharma', submittedFull: 'Rajesh Sharma, Engineering', date: '01 Nov 2026',
        type: 'Component · Electrical', unitSource: 'Nos · Buy from supplier',
        qcRule: 'Standard IQC quantity + hi-pot check', whyHere: 'Active production item',
        usedIn: '4 bills of materials', checks: ['All checks passed']
      },
      {
        id: 'FT-1112-IMP', tab: 'items', status: 'approved',
        title: 'CI Impeller 150 mm', subtitle: 'Component · Casting · Nos · Make',
        reasonTag: 'Approved', reasonTone: 'green',
        submittedBy: 'Meera Nair', submittedFull: 'Meera Nair, Production Eng.', date: '28 Oct 2026',
        type: 'Component · Casting', unitSource: 'Nos · Make & Subcontract',
        qcRule: 'Dynamic balancing ISO G2.5', whyHere: 'Active impeller specification',
        usedIn: '5 bills of materials', checks: ['Drawing approved', 'Balancing spec attached']
      },
      {
        id: 'FT-1110-SHF', tab: 'items', status: 'approved',
        title: 'SS410 Shaft 28 mm', subtitle: 'Raw material · Steel · Nos · Buy',
        reasonTag: 'Approved', reasonTone: 'green',
        submittedBy: 'Vikram Menon', submittedFull: 'Vikram Menon, Engineering', date: '25 Oct 2026',
        type: 'Raw material · Steel', unitSource: 'Nos · Buy from supplier',
        qcRule: 'Mill test cert & hardness test', whyHere: 'Active shaft specification',
        usedIn: '3 bills of materials', checks: ['Mill cert attached']
      },
      {
        id: 'FT-1109-BRG', tab: 'items', status: 'approved',
        title: 'Deep Groove Bearing 6205-2RS', subtitle: 'Component · Mechanical · Nos · Buy',
        reasonTag: 'Approved', reasonTone: 'green',
        submittedBy: 'Rajesh Sharma', submittedFull: 'Rajesh Sharma, Engineering', date: '22 Oct 2026',
        type: 'Component · Mechanical', unitSource: 'Nos · Buy from supplier',
        qcRule: 'Radial clearance & seal check', whyHere: 'Standard bearing across pump series',
        usedIn: '6 bills of materials', checks: ['Vendor datasheet verified']
      },
      // 1 Obsolete item
      {
        id: 'FT-0902-CAS', tab: 'items', status: 'obsolete',
        title: 'Legacy Casing FG200', subtitle: 'Raw material · Casting · Nos · Buy',
        reasonTag: 'Obsolete', reasonTone: 'neutral',
        submittedBy: 'Vikram Menon', submittedFull: 'Vikram Menon, Engineering', date: '18 Oct 2026',
        type: 'Raw material · Casting', unitSource: 'Nos · Retired',
        qcRule: 'No longer ordered', whyHere: 'Replaced by FG260 casing',
        usedIn: '0 active BOMs', checks: ['Stock depleted to zero']
      },
      // BOMs (4 pending)
      {
        id: 'BOM-1530-A', tab: 'boms', status: 'pending',
        title: 'Model 1530 Pump Assembly', subtitle: 'BOM · Rev A · 24 child parts',
        reasonTag: 'New BOM', reasonTone: 'info',
        submittedBy: 'Meera Nair', submittedFull: 'Meera Nair, Production Eng.', date: '12 Nov 2026',
        type: 'Bill of Materials · Rev A', unitSource: '1 pump · Make in-house',
        qcRule: 'Final laser-mark traceability required',
        whyHere: 'Ready to release for MRP planning', usedIn: 'PO-PRD-0443',
        checks: ['All 24 parts approved', 'Scrap allowance set to 1.5%', 'Cost roll-up verified']
      },
      {
        id: 'BOM-KORVA-SPL', tab: 'boms', status: 'pending',
        title: 'KORVA-SPL-100 Self-priming', subtitle: 'BOM · Rev C · 31 child parts',
        reasonTag: 'Spec changed (rev C)', reasonTone: 'amber',
        submittedBy: 'Meera Nair', submittedFull: 'Meera Nair, Production Eng.', date: '14 Nov 2026',
        type: 'Bill of Materials · Rev C', unitSource: '1 pump · Make in-house',
        qcRule: 'Pressure test 6 bar mandatory',
        whyHere: 'Mechanical seal upgraded to Viton 32 mm', usedIn: 'PO-PRD-0422',
        checks: ['Seal substitution checked', 'MRP delta calculated', 'QA notified']
      },
      {
        id: 'BOM-MONO-50', tab: 'boms', status: 'pending',
        title: 'KORVA-MONO-50 Monoblock', subtitle: 'BOM · Rev B · 19 child parts',
        reasonTag: 'New BOM', reasonTone: 'info',
        submittedBy: 'Vikram Menon', submittedFull: 'Vikram Menon, Engineering', date: '15 Nov 2026',
        type: 'Bill of Materials · Rev B', unitSource: '1 pump · Make in-house',
        qcRule: 'Standard assembly checklist',
        whyHere: 'New motor mount bracket added', usedIn: 'PO-PRD-0435',
        checks: ['CAD drawing attached', 'Routing hours confirmed', 'Cost variance within 2%']
      },
      {
        id: 'BOM-SUB-75', tab: 'boms', status: 'pending',
        title: 'KORVA-SUB-75 High head', subtitle: 'BOM · Rev A · 27 child parts',
        reasonTag: 'New BOM', reasonTone: 'info',
        submittedBy: 'Meera Nair', submittedFull: 'Meera Nair, Production Eng.', date: '16 Nov 2026',
        type: 'Bill of Materials · Rev A', unitSource: '1 pump · Make in-house',
        qcRule: 'Submersible IP68 leak test',
        whyHere: 'Needed for December build plan', usedIn: 'PO-PRD-0448',
        checks: ['All child items active', 'Subcontract step mapped', 'Cost approved by Ops']
      },
      // Purchase Order (1 pending above CEO limit)
      {
        id: 'PO-2026-141', tab: 'pos', status: 'pending',
        title: 'SS410 Shaft Bars & Bushings', subtitle: 'Purchase order · Shakti Steel Traders · ₹2,44,000',
        reasonTag: 'Above limit (₹2.44 L)', reasonTone: 'amber',
        submittedBy: 'Anita M.', submittedFull: 'Anita M., Purchase', date: '24 Nov 2026',
        type: 'Purchase Order · Above ₹2.00 L limit', unitSource: '85 nos · Delivery 12 days',
        qcRule: 'Incoming mill test cert & hardness check',
        whyHere: 'Value ₹2,44,000 exceeds manager sign-off limit', usedIn: '3 open pump orders',
        checks: ['3 vendor quotes compared', 'Lowest landed cost chosen', 'Budget available in Nov plan']
      }
    ],

    // Open Alerts (Viton gaskets minimum aligned to 60 per Figma)
    alerts: [
      {
        id: 'ALT-01', severity: 'critical', status: 'open',
        title: 'Bearings (6205-2RS) at 8 nos',
        detail: 'Minimum is 50 nos · Plant warehouse',
        impact: 'Blocks 3 production orders',
        owner: 'Karthik S', ownerRole: 'Stores', ownerInitials: 'KS',
        openFor: '2 hours', action: 'Raise purchase request'
      },
      {
        id: 'ALT-02', severity: 'critical', status: 'open',
        title: 'Impeller lot QC-410 rejected',
        detail: 'Prime Impeller Industries',
        impact: '24 pcs moved to rejected-stock bin',
        owner: 'Divya P', ownerRole: 'Quality', ownerInitials: 'DP',
        openFor: '5 hours', action: 'Raise replacement PO'
      },
      {
        id: 'ALT-03', severity: 'critical', status: 'open',
        title: 'Challan DC-OUT-202 is 14 days late',
        detail: 'Lakshmi CNC Works',
        impact: '34 impellers not returned',
        owner: 'Suresh K', ownerRole: 'Job Work', ownerInitials: 'SK',
        openFor: '14 days', action: 'Escalate to vendor'
      },
      {
        id: 'ALT-04', severity: 'warning', status: 'open',
        title: 'PO-2026-126 is 6 days late',
        detail: 'Shakti Steel Traders',
        impact: '92 m of shaft bar delayed',
        owner: 'Anita M', ownerRole: 'Purchase', ownerInitials: 'AM',
        openFor: '6 days', action: 'Follow up with supplier'
      },
      {
        id: 'ALT-05', severity: 'warning', status: 'open',
        title: 'Mechanical seals (32 mm) at 14 nos',
        detail: 'Minimum is 40 nos · Main warehouse',
        impact: 'Below safety level',
        owner: 'Karthik S', ownerRole: 'Stores', ownerInitials: 'KS',
        openFor: '1 day', action: 'Release PR-2026-312'
      },
      {
        id: 'ALT-06', severity: 'warning', status: 'open',
        title: 'Viton gaskets (1530-GK) at 5 nos',
        detail: 'Minimum is 60 nos · Main warehouse',
        impact: 'Below safety level',
        owner: 'Karthik S', ownerRole: 'Stores', ownerInitials: 'KS',
        openFor: '1 day', action: 'Raise purchase request'
      }
    ],

    resolvedAlerts: [
      { title: 'Challan DC-H2026-0079 matched to invoice', by: 'Closed by Anita M., Purchase', time: '14 min to resolve' },
      { title: 'M10 hex bolts restocked', by: 'Closed by Karthik S., Stores', time: '22 min to resolve' },
      { title: 'Gasket lot QC-407 released', by: 'Closed by Divya P., Quality', time: '18 min to resolve' }
    ],

    jobWork: {
      totalOrders: 16, openOrders: 12, closedOrders: 4,
      unitsSent: 811, unitsReturned: 686, returnPct: 84.6, unitsOut: 125,
      aging: [
        { label: 'Out over 7 days', count: 5, pct: 42, color: '#B91C1C', tone: 'red' },
        { label: 'Out 4–7 days', count: 4, pct: 33, color: '#ED6E0D', tone: 'amber' },
        { label: 'Out 1–3 days', count: 3, pct: 25, color: '#0D7A5F', tone: 'green' }
      ],
      vendors: [
        { name: 'Lakshmi CNC Works', short: 'Lakshmi CNC', challans: 5, units: 48, oldest: 'DC-OUT-202 · out 21 days, 14 days late', late: true, cta: 'Escalate to vendor' },
        { name: 'Sri Venkateswara Foundries', short: 'Sri Venkateswara', challans: 4, units: 42, oldest: 'DC-OUT-215 · out 9 days', late: false, cta: 'Request return date' },
        { name: 'Anand Heat Treaters', short: 'Anand Heat', challans: 3, units: 35, oldest: 'DC-OUT-221 · out 6 days', late: false, cta: 'Request return date' }
      ],
      orders: [
        { order: 'JW-PO-2026-028', vendor: 'Lakshmi CNC Works', work: 'Gunmetal bush turning', qty: '120 pcs', due: '11 Nov', status: 'Overdue 14 days', tone: 'red' },
        { order: 'JW-PO-2026-039', vendor: 'Sri Venkateswara Foundries', work: 'Pump casing machining', qty: '30 pcs', due: '27 Nov', status: 'Ready to return', tone: 'green' },
        { order: 'JW-PO-2026-042', vendor: 'Lakshmi CNC Works', work: 'CI impeller 150 mm facing', qty: '50 pcs', due: '29 Nov', status: 'In machining', tone: 'info' },
        { order: 'JW-PO-2026-035', vendor: 'Anand Heat Treaters', work: 'SS410 shaft hardening', qty: '80 pcs', due: '30 Nov', status: 'Quench and temper', tone: 'amber' }
      ],
      processes: [
        { name: 'Dynamic balancing', sub: 'CI impellers 150 and 160 mm · Lakshmi CNC', orders: '5 orders', units: '140 units' },
        { name: 'Hard chrome plating', sub: 'SS410 shafts 28 mm · Anand Heat', orders: '4 orders', units: '95 units' },
        { name: 'Heavy casing boring', sub: 'Casings · Sri Venkateswara', orders: '4 orders', units: '60 units' },
        { name: 'Induction hardening', sub: 'Motor rotors and sleeves · Anand Heat', orders: '3 orders', units: '85 units' }
      ]
    },

    production: {
      total: 10, completed: 4, running: 3, planned: 3, totalUnits: 150,
      completedUnits: 58, runningUnits: 30, plannedUnits: 62,
      wipL: 12.60, wipUnits: 82, wipPerUnit: 15366,
      wipSeries: [
        { label: 'Aug', sub: '48 units', val: 7.4 },
        { label: 'Sep', sub: '64', val: 9.7 },
        { label: 'Oct', sub: '73', val: 11.1 },
        { label: 'Nov', sub: '82', val: 12.6 }
      ],
      lateOrders: [
        { id: 'PO-PRD-0422 · KORVA-SPL-100 Self-priming', days: 11, pct: 100, tone: 'red-fade' },
        { id: 'PO-PRD-0435 · KORVA-MONO-50 Monoblock', days: 6, pct: 60, tone: 'red-fade' },
        { id: 'PO-PRD-0443 · KORVA-IND-200 Heavy duty', days: 3, pct: 30, tone: 'amber' },
        { id: 'PO-PRD-0448 · KORVA-SUB-75 High head', days: 2, pct: 20, tone: 'amber' }
      ],
      shortages: [
        { code: 'FT-1530-CAS', name: 'Impeller Casing FG260', priority: 'Critical', tone: 'red', inStock: 18, needed: 45, shortBy: '27 pcs', failedQc: '8 pcs' },
        { code: 'FT-1530-SEAL', name: 'Viton Mechanical Seal 32 mm', priority: 'Critical', tone: 'red', inStock: 22, needed: 35, shortBy: '13 pcs', failedQc: '4 pcs' },
        { code: 'FT-1530-MOT', name: '3 HP Copper Stator Assembly', priority: 'High', tone: 'amber', inStock: 14, needed: 30, shortBy: '16 pcs', failedQc: '3 pcs' },
        { code: 'HEX-M8-30', name: 'SS304 Hex Flange Bolts M8', priority: 'High', tone: 'amber', inStock: 175, needed: 250, shortBy: '75 pcs', failedQc: '25 pcs' }
      ]
    },

    quality: {
      heldOnHold: 2, heldRejected: 2,
      rejectedTotalPcs: 94, totalLots: 36,
      byItem: [
        { label: 'Gaskets', val: 23, pct: 100 },
        { label: 'Shafts', val: 19, pct: 83 },
        { label: 'Bearings', val: 17, pct: 74 },
        { label: 'Impellers', val: 14, pct: 61 },
        { label: 'Mechanical seals', val: 11, pct: 48 },
        { label: 'Other items', val: 10, pct: 43 }
      ],
      bySupplier: [
        { label: 'Amba Seals & Gaskets', val: '34 pcs', pct: 100, tone: 'red' },
        { label: 'Shakti Steel Traders', val: '26 pcs', pct: 76, tone: 'red' },
        { label: 'Nova Bearings', val: '17 pcs', pct: 50, tone: 'amber' },
        { label: 'Prime Impeller Industries', val: '14 pcs', pct: 41, tone: 'amber' },
        { label: 'Precision Castings Pvt Ltd', val: '2 pcs', pct: 12, tone: 'grey' },
        { label: 'Sri Venkateswara Foundries', val: '1 pc', pct: 6, tone: 'grey' }
      ],
      lotStatus: [
        { label: 'Waiting for check', count: 18, pct: '50.0%', tone: 'info' },
        { label: 'Accepted', count: 8, pct: '22.2%', tone: 'green' },
        { label: 'Sent for rework', count: 6, pct: '16.7%', tone: 'amber' },
        { label: 'Rejected', count: 4, pct: '11.1%', tone: 'red' }
      ],
      monthlySeries: [
        { label: 'Jun', val: 120 }, { label: 'Jul', val: 118 }, { label: 'Aug', val: 109 },
        { label: 'Sep', val: 104 }, { label: 'Oct', val: 99 }, { label: 'Nov', val: 94, highlight: true }
      ],
      waitingLongest: [
        { lot: 'QC-418', item: 'Bearings 6205-2RS', supplier: 'Nova Bearings', qty: '120 pcs', wait: '5 days' },
        { lot: 'QC-421', item: 'Mechanical seal 32 mm', supplier: 'Amba Seals & Gaskets', qty: '80 pcs', wait: '4 days' },
        { lot: 'QC-425', item: 'SS410 shaft bar', supplier: 'Shakti Steel Traders', qty: '40 pcs', wait: '3 days' }
      ]
    },

    procurement: {
      openPOs: 30, overduePOs: 14, committedCr: 1.35,
      otdPct: 59, otdDelivered: 26, otdDue: 44, prsWaiting: 5,
      otdSeries: [
        { label: 'Jun', val: 38 }, { label: 'Jul', val: 42 }, { label: 'Aug', val: 47 },
        { label: 'Sep', val: 51 }, { label: 'Oct', val: 55 }, { label: 'Nov', val: 59, highlight: true }
      ],
      overdueVendors: [
        { name: 'Apex Mechanical Works', label: '21 days · 5 orders', pct: 100, tone: 'red' },
        { name: 'Prime Impeller Industries', label: '17 days · 4 orders', pct: 81, tone: 'red' },
        { name: 'Industrial Electrical Supplies', label: '12 days · 3 orders', pct: 57, tone: 'amber' },
        { name: 'Shakti Steel Traders', label: '6 days · 2 orders', pct: 29, tone: 'amber' }
      ],
      deliveries: [
        { challan: 'DC-H2026-0081', supplier: 'Apex Mechanical Works', ordered: '120 nos', received: '120 nos', status: 'Awaiting invoice', tone: 'amber', cta: 'Request invoice' },
        { challan: 'DC-H2026-0082', supplier: 'Prime Impeller Industries', ordered: '80 nos', received: '76 nos', status: '4 nos short', tone: 'red', cta: 'Resolve shortfall', primary: true },
        { challan: 'DC-H2026-0089', supplier: 'Lakshmi CNC Works', ordered: '45 nos', received: '45 nos', status: 'Awaiting invoice', tone: 'amber', cta: 'Request invoice' },
        { challan: 'DC-H2026-0092', supplier: 'Industrial Electrical Supplies', ordered: '60 nos', received: '60 nos', status: 'Awaiting invoice', tone: 'amber', cta: 'Request invoice' }
      ]
    },

    accountability: {
      waitingSignOff: [
        { count: 2, label: 'Invoice match', tone: 'info' },
        { count: 4, label: 'Quality inspection', tone: 'amber' },
        { count: 2, label: 'Stores issue', tone: 'info' },
        { count: 3, label: 'Purchase request approval', tone: 'info' },
        { count: 2, label: 'Purchase order approval', tone: 'info' }
      ],
      handovers: [
        { name: 'Receipt to quality check', sub: 'Within target', days: '3 days', tone: 'green' },
        { name: 'Receipt to production', sub: '1 day over target', days: '6 days', tone: 'amber' },
        { name: 'Receipt to subcontractor', sub: '4 days over target', days: '9 days', tone: 'red' }
      ],
      processedBy: [
        { name: 'Production Lead', id: 'U-PRD-01', detail: '45 entries · 50%', pct: 100, color: 'teal' },
        { name: 'Stores Officer', id: 'U-STR-02', detail: '30 entries · 33%', pct: 67, color: 'info' },
        { name: 'Receiving Clerk', id: 'U-STR-01', detail: '15 entries · 17%', pct: 33, color: 'amber' }
      ],
      exceptionsTotal: 40,
      exceptions: [
        { name: 'Purchase order approval', count: 16, pct: 100, tone: 'red' },
        { name: 'Purchase request approval', count: 12, pct: 75, tone: 'amber' },
        { name: 'Quality inspection', count: 8, pct: 50, tone: 'info' },
        { name: 'Invoice match', count: 4, pct: 25, tone: 'grey' }
      ]
    },

    audit: {
      rejectedTotal: 7, rejectedItems: 4, rejectedBoms: 3,
      deletedTotal: 5, deletedItems: 3, deletedBoms: 2,
      entries: [
        { id: 'AUD-904', action: 'Rejected', object: 'FT-1088-IMP', type: 'Item', by: 'Executive Management', date: '24 Nov 2026 · 14:22', note: 'Missing metallurgical hardness test cert.' },
        { id: 'AUD-901', action: 'Rejected', object: 'BOM-MONO-40', type: 'BOM', by: 'Executive Management', date: '21 Nov 2026 · 11:05', note: 'Incorrect gasket diameter (28 mm vs 32 mm).' },
        { id: 'AUD-896', action: 'Deleted', object: 'FT-TEMP-019', type: 'Item', by: 'Rajesh Sharma (Eng.)', date: '18 Nov 2026 · 16:40', note: 'Duplicate draft record archived to immutable log.' },
        { id: 'AUD-889', action: 'Deleted', object: 'BOM-DRAFT-08', type: 'BOM', by: 'Meera Nair (Prod.)', date: '15 Nov 2026 · 09:12', note: 'Superseded by Rev A release.' }
      ]
    },

    // Pump Traceability — Complete Upstream & Downstream datasets per Figma frames
    traceability: {
      coveragePct: 99.2,
      totalSerials: 1248,
      pumps: {
        'SP5-1042': {
          serial: 'SP5-1042',
          model: '1530 Assembled Pump · Batch LOT-2007',
          currentLocation: 'Finished Goods Warehouse',
          leadTime: '109 days',
          mainVendor: 'Lakshmi CNC Works',
          assembledOn: '14 Nov 2026',
          upstreamChain: [
            { label: 'Purchase Order', val: 'PO-2026-510', meta: '28 Jul 2026' },
            { label: 'Supplier', val: 'Lakshmi CNC Works', meta: 'VND-LAKSHMI-01' },
            { label: 'Material / Component', val: '1530 Casing Kit', meta: 'MAT-1530-KIT' },
            { label: 'Batch / Lot', val: 'LOT-2007', meta: '45 nos lot' },
            { label: 'Goods Receipt', val: 'GRN-308', meta: '8 Sep 2026' },
            { label: 'Incoming QC', val: 'QC-411', meta: 'Passed · 9 Sep 2026', pass: true }
          ],
          downstreamChain: [
            { label: 'Work Order', val: 'WO-2026-884', meta: 'Station ASY-02' },
            { label: 'Job Work Dispatch', val: 'DC-OUT-202', meta: '14 Sep · 45 nos' },
            { label: 'Job Work Return', val: 'DC-IN-202', meta: '14 Oct · 45 nos', pass: true },
            { label: 'Pump Assembly', val: 'SP5-1042', meta: '14 Nov 2026' },
            { label: 'FG Inventory', val: 'FG Warehouse', meta: 'Bin A-14 · In Stock' },
            { label: 'Delivery / Dispatch', val: 'Pending Dispatch', meta: 'No dispatch record', pending: true }
          ],
          steps: [
            {
              step: 1, badge: 'Verified', title: 'Purchase order raised', ref: 'PO-2026-510', date: '28 Jul 2026 · start',
              heading: 'STEP 1 · PURCHASE ORDER DETAILS', subHeading: 'PO-2026-510 · Lakshmi CNC Works',
              statusBadge: 'Completed', note: '45 × ₹2,380 = ₹1,07,100',
              actions: ['Open Purchase Order', 'View Invoice', 'View Approval History'],
              kv: [
                { k: 'Purchase Order', v: 'PO-2026-510' },
                { k: 'Supplier', v: 'Lakshmi CNC Works' },
                { k: 'Vendor Code', v: 'VND-LAKSHMI-01' },
                { k: 'Unit Price', v: formatINR(2380) },
                { k: 'Quantity Ordered', v: '45 nos' },
                { k: 'Total Value', v: formatINR(107100) },
                { k: 'Lead Time', v: '15 days' },
                { k: 'Payment Terms', v: 'Pay in 30 days' },
                { k: 'Approved By', v: 'Flowtech Admin (CEO)' }
              ]
            },
            {
              step: 2, badge: 'Verified', title: 'Material received', ref: 'Goods receipt GRN-308', date: '8 Sep 2026 · day 42',
              heading: 'STEP 2 · GOODS RECEIPT DETAILS', subHeading: 'GRN-308 · Main Warehouse (Z1)',
              statusBadge: 'Verified count', note: 'All 45 units received with mill certificate',
              actions: ['Open GRN Record', 'View Weighbridge Slip'],
              kv: [
                { k: 'GRN Number', v: 'GRN-308' }, { k: 'Warehouse', v: 'Main (Z1)' }, { k: 'Storage Bin', v: 'Z1-R04-B02' },
                { k: 'Receiving Clerk', v: 'U-STR-01' }, { k: 'Challan Number', v: 'DC-LCW-198' }, { k: 'Qty Received', v: '45 nos' },
                { k: 'Shortage / Damage', v: '0 nos' }, { k: 'Weighbridge Match', v: 'Yes (184.2 kg)' }, { k: 'Received On', v: '8 Sep 2026' }
              ]
            },
            {
              step: 3, badge: 'Passed', title: 'Incoming quality check', ref: 'Lot QC-411', date: '9 Sep 2026 · same day',
              heading: 'STEP 3 · INCOMING QC REPORT', subHeading: 'Report QC-411 · Divya P. (Quality)',
              statusBadge: '45 of 45 passed', note: 'Zero deviations across 45 inspected castings',
              actions: ['Open QC Report', 'Download Certificate'],
              kv: [
                { k: 'Lot Number', v: 'QC-411' }, { k: 'Inspector', v: 'Divya P. (U-QC-03)' }, { k: 'Sample Size', v: '100% (45 nos)' },
                { k: 'Hardness (HB)', v: '215 HB (in spec)' }, { k: 'Bore Tolerance', v: '±0.02 mm' }, { k: 'Accepted', v: '45 nos' },
                { k: 'Rejected', v: '0 nos' }, { k: 'Rework Required', v: 'None' }, { k: 'Passed On', v: '9 Sep 2026' }
              ]
            },
            {
              step: 4, badge: 'Returned', title: 'Sent for job work', ref: 'Challan DC-OUT-202', date: '14 Oct 2026 · out 31 days',
              heading: 'STEP 4 · JOB WORK SUBCONTRACTING', subHeading: 'DC-OUT-202 · Lakshmi CNC Works',
              statusBadge: 'Reconciled', note: 'Returned balanced with vibration report',
              actions: ['Open Job Work', 'View DC-IN-202'],
              kv: [
                { k: 'Outward Challan', v: 'DC-OUT-202' }, { k: 'Inward Challan', v: 'DC-IN-202' }, { k: 'Process', v: 'Dynamic balancing' },
                { k: 'Sent Out', v: '45 nos' }, { k: 'Returned', v: '45 nos' }, { k: 'Days Out', v: '31 days' },
                { k: 'Balance Grade', v: 'ISO G2.5' }, { k: 'Job Work Cost', v: formatINR(18900) }, { k: 'Returned On', v: '14 Oct 2026' }
              ]
            },
            {
              step: 5, badge: 'Assembled', title: 'Pump assembled', ref: 'SP5-1042', date: '14 Nov 2026 · final step',
              heading: 'STEP 5 · FINAL ASSEMBLY & ETCHING', subHeading: 'Station ASY-02 · Operator U-PRD-01',
              statusBadge: 'Assembly Completed', note: '2D serial code permanently etched on casing',
              actions: ['Open Work Order', 'Print Serial Label'],
              kv: [
                { k: 'Work Order', v: 'WO-2026-884' }, { k: 'Serial Number', v: 'SP5-1042' }, { k: 'Motor Serial', v: 'MOT-26-8841' },
                { k: 'Hydro Test', v: '18.0 bar · Pass' }, { k: 'Run Current', v: '4.1 A @ 415 V' }, { k: 'Operator', v: 'U-PRD-01' },
                { k: 'Batch / Lot', v: 'LOT-2007' }, { k: 'Station', v: 'ASY-02' }, { k: 'Etched At', v: '14 Nov · 16:40' }
              ]
            }
          ],
          downstreamSteps: [
            {
              step: 1, badge: 'Completed', title: 'Work Order', ref: 'WO-2026-884', date: '12 Sep 2026',
              heading: 'STEP 1 · WORK ORDER RELEASE', subHeading: 'WO-2026-884 · Production Planner',
              statusBadge: 'Released', note: '45 pump assemblies scheduled on Station ASY-02',
              actions: ['Open Work Order', 'View BOM'],
              kv: [
                { k: 'Work Order', v: 'WO-2026-884' }, { k: 'Line / Station', v: 'ASY-02' }, { k: 'Planned Qty', v: '45 units' },
                { k: 'Model', v: '1530 Pump' }, { k: 'Batch / Lot', v: 'LOT-2007' }, { k: 'Released By', v: 'Production Planner' },
                { k: 'Priority', v: 'Standard' }, { k: 'Material Ready', v: '100%' }, { k: 'Release Date', v: '12 Sep 2026' }
              ]
            },
            {
              step: 2, badge: 'Returned', title: 'Job Work Cycle', ref: 'DC-OUT-202', date: '14 Sep → 14 Oct',
              heading: 'STEP 2 · SUBCONTRACT CYCLE', subHeading: 'DC-OUT-202 → DC-IN-202 · Lakshmi CNC',
              statusBadge: 'Reconciled', note: '45 of 45 units returned and passed incoming check',
              actions: ['Open Challan', 'View Return Note'],
              kv: [
                { k: 'Dispatch DC', v: 'DC-OUT-202' }, { k: 'Return DC', v: 'DC-IN-202' }, { k: 'Vendor', v: 'Lakshmi CNC Works' },
                { k: 'Dispatched', v: '14 Sep · 45 nos' }, { k: 'Returned', v: '14 Oct · 45 nos' }, { k: 'Cycle Time', v: '30 days' },
                { k: 'Scrap / Loss', v: '0 nos' }, { k: 'Balance Grade', v: 'ISO G2.5' }, { k: 'QC Status', v: 'Passed' }
              ]
            },
            {
              step: 3, badge: 'Completed', title: 'Pump Assembly', ref: 'Lot QC-411 · SP5-1042', date: '14 Nov 2026',
              heading: 'STEP 3 · ASSEMBLY & HYDRO TEST', subHeading: 'SP5-1042 · Station ASY-02',
              statusBadge: 'Passed', note: 'Hydrostatic pressure test passed at 18 bar',
              actions: ['Open Assembly Log', 'View Test Sheet'],
              kv: [
                { k: 'Serial Number', v: 'SP5-1042' }, { k: 'Station', v: 'ASY-02' }, { k: 'Operator', v: 'U-PRD-01' },
                { k: 'Hydro Test', v: 'Passed · 18 bar' }, { k: '2D Laser Mark', v: 'Verified' }, { k: 'Motor Serial', v: 'MOT-26-8841' },
                { k: 'Batch / Lot', v: 'LOT-2007' }, { k: 'Sign-off', v: 'Divya P. (QC)' }, { k: 'Completed', v: '14 Nov · 16:40' }
              ]
            },
            {
              step: 4, badge: 'In Stock', title: 'FG Inventory', ref: 'FG-WH-01 · Bin A-14', date: '14 Nov 2026',
              heading: 'STEP 4 · FINISHED GOODS INVENTORY', subHeading: 'FG-WH-01 · Finished Goods Warehouse',
              statusBadge: 'In Stock', note: 'Ready for dispatch allocation · 0 customer orders linked',
              actions: ['Open Inventory Ledger', 'Print Bin Label'],
              kv: [
                { k: 'Serial Number', v: 'SP5-1042' },
                { k: 'Warehouse Code', v: 'FG-WH-01' },
                { k: 'Storage Bin', v: 'Bin A-14' },
                { k: 'Stock Status', v: 'Available (Unallocated)' },
                { k: 'Put-Away Date', v: '14 Nov 2026' },
                { k: 'Batch / Lot', v: 'LOT-2007' },
                { k: 'Quality Release', v: 'Passed · Hydro 18 bar' },
                { k: 'Custodian', v: 'FG Storekeeper R-FG-01' },
                { k: 'Dispatch Status', v: 'Not Dispatched' }
              ]
            },
            {
              step: 5, badge: 'Pending', title: 'Customer Dispatch', ref: 'Awaiting sales order', date: 'Not dispatched',
              heading: 'STEP 5 · CUSTOMER DISPATCH', subHeading: 'Awaiting sales order allocation',
              statusBadge: 'Pending Dispatch', note: 'No customer dispatch or delivery challan recorded yet',
              actions: ['Check Sales Orders'],
              kv: [
                { k: 'Sales Order', v: 'Unallocated' }, { k: 'Customer', v: 'Pending' }, { k: 'Delivery Challan', v: 'Not created' },
                { k: 'Packing Slip', v: 'Not created' }, { k: 'Carrier', v: '—' }, { k: 'Dispatch Date', v: 'Pending' },
                { k: 'Warehouse Bin', v: 'FG-WH-01 · Bin A-14' }, { k: 'Ready to Ship', v: 'Yes' }, { k: 'Status', v: 'In Stock' }
              ]
            }
          ],
          lockedLog: [
            { title: '2D code etched & hydro-tested', sub: 'Station ASY-02 · Operator U-PRD-01', time: '14 Nov · 16:40' },
            { title: 'Job work returned (45 of 45 nos)', sub: 'DC-IN-202 · Lakshmi CNC Works', time: '14 Oct · 14:10' },
            { title: 'Incoming QC passed (QC-411)', sub: 'Inspector U-QC-03 · 0 deviations', time: '9 Sep · 11:15' },
            { title: 'PO-2026-510 approved by CEO', sub: `Flowtech Admin · ${formatINR(107100)}`, time: '28 Jul · 09:20' }
          ],
          downstreamLog: [
            { title: 'Received into FG-WH-01 (Bin A-14)', sub: 'FG Storekeeper R-FG-01 · 1 unit', time: '14 Nov · 17:05' },
            { title: 'Assembly & hydro test passed', sub: 'Station ASY-02 · Operator U-PRD-01', time: '14 Nov · 16:40' },
            { title: 'Job work returned (45 of 45 nos)', sub: 'DC-IN-202 · Lakshmi CNC Works', time: '14 Oct · 14:10' },
            { title: 'Work order WO-2026-884 released', sub: 'Production Planner · 45 units', time: '12 Sep · 10:00' }
          ],
          exceptions: [
            { text: 'All upstream & job work quantities reconciled (45/45)', badge: 'Verified', tone: 'green' },
            { text: 'Customer dispatch / delivery challan pending', badge: 'In Stock', tone: 'amber' }
          ]
        },
        'SP5-1043': {
          serial: 'SP5-1043',
          model: 'KORVA-SPL-100 Self-priming · Batch LOT-2008',
          currentLocation: 'Finished Goods Warehouse',
          leadTime: '94 days',
          mainVendor: 'Sri Venkateswara Foundries',
          assembledOn: '19 Nov 2026',
          upstreamChain: [
            { label: 'Purchase Order', val: 'PO-2026-524', meta: '17 Aug 2026' },
            { label: 'Supplier', val: 'Sri Venkateswara', meta: 'VND-SVF-04' },
            { label: 'Material / Component', val: 'SPL-100 Casing', meta: 'MAT-SPL-CAS' },
            { label: 'Batch / Lot', val: 'LOT-2008', meta: '50 nos lot' },
            { label: 'Goods Receipt', val: 'GRN-322', meta: '29 Aug 2026' },
            { label: 'Incoming QC', val: 'QC-428', meta: 'Passed · 2 Sep 2026', pass: true }
          ],
          downstreamChain: [
            { label: 'Work Order', val: 'WO-2026-899', meta: 'Station ASY-01' },
            { label: 'Job Work Dispatch', val: 'DC-OUT-215', meta: '22 Sep · 50 nos' },
            { label: 'Job Work Return', val: 'DC-IN-215', meta: '6 Oct · 50 nos', pass: true },
            { label: 'Pump Assembly', val: 'SP5-1043', meta: '19 Nov 2026' },
            { label: 'FG Inventory', val: 'FG Warehouse', meta: 'Bin B-06 · In Stock' },
            { label: 'Delivery / Dispatch', val: 'Pending Dispatch', meta: 'No dispatch record', pending: true }
          ],
          steps: [
            {
              step: 1, badge: 'Verified', title: 'Purchase order raised', ref: 'PO-2026-524', date: '17 Aug 2026 · start',
              heading: 'STEP 1 · PURCHASE ORDER DETAILS', subHeading: 'PO-2026-524 · Sri Venkateswara Foundries',
              statusBadge: 'Completed', note: '50 × ₹2,850 = ₹1,42,500',
              actions: ['Open Purchase Order', 'View Invoice'],
              kv: [
                { k: 'Purchase Order', v: 'PO-2026-524' }, { k: 'Supplier', v: 'Sri Venkateswara' }, { k: 'Vendor Code', v: 'VND-SVF-04' },
                { k: 'Unit Price', v: formatINR(2850) }, { k: 'Quantity Ordered', v: '50 nos' }, { k: 'Total Value', v: formatINR(142500) },
                { k: 'Lead Time', v: '12 days' }, { k: 'Payment Terms', v: 'Pay in 30 days' }, { k: 'Approved By', v: 'Flowtech Admin (CEO)' }
              ]
            },
            {
              step: 2, badge: 'Verified', title: 'Material received', ref: 'Goods receipt GRN-322', date: '29 Aug 2026 · day 12',
              heading: 'STEP 2 · GOODS RECEIPT DETAILS', subHeading: 'GRN-322 · Plant Warehouse (Z2)',
              statusBadge: 'Verified count', note: 'All 50 castings verified',
              actions: ['Open GRN Record'],
              kv: [
                { k: 'GRN Number', v: 'GRN-322' }, { k: 'Warehouse', v: 'Plant (Z2)' }, { k: 'Storage Bin', v: 'Z2-R02-B09' },
                { k: 'Receiving Clerk', v: 'U-STR-02' }, { k: 'Challan Number', v: 'DC-SVF-112' }, { k: 'Qty Received', v: '50 nos' },
                { k: 'Shortage / Damage', v: '0 nos' }, { k: 'Weighbridge Match', v: 'Yes (242.0 kg)' }, { k: 'Received On', v: '29 Aug 2026' }
              ]
            },
            {
              step: 3, badge: 'Passed', title: 'Incoming quality check', ref: 'Lot QC-428', date: '2 Sep 2026 · day 16',
              heading: 'STEP 3 · INCOMING QC REPORT', subHeading: 'Report QC-428 · Divya P.',
              statusBadge: '50 of 50 passed', note: '50 of 50 units cleared for machining',
              actions: ['Open QC Report'],
              kv: [
                { k: 'Lot Number', v: 'QC-428' }, { k: 'Inspector', v: 'Divya P.' }, { k: 'Sample Size', v: '100% (50 nos)' },
                { k: 'Hardness (HB)', v: '220 HB' }, { k: 'Bore Tolerance', v: '±0.02 mm' }, { k: 'Accepted', v: '50 nos' },
                { k: 'Rejected', v: '0 nos' }, { k: 'Rework', v: 'None' }, { k: 'Passed On', v: '2 Sep 2026' }
              ]
            },
            {
              step: 4, badge: 'Returned', title: 'Sent for job work', ref: 'Challan DC-OUT-215', date: '6 Oct 2026 · out 14 days',
              heading: 'STEP 4 · JOB WORK SUBCONTRACTING', subHeading: 'DC-OUT-215 · Sri Venkateswara',
              statusBadge: 'Reconciled', note: 'Returned on schedule',
              actions: ['Open Job Work'],
              kv: [
                { k: 'Outward Challan', v: 'DC-OUT-215' }, { k: 'Inward Challan', v: 'DC-IN-215' }, { k: 'Process', v: 'Heavy casing boring' },
                { k: 'Sent Out', v: '50 nos' }, { k: 'Returned', v: '50 nos' }, { k: 'Days Out', v: '14 days' },
                { k: 'Surface Finish', v: 'Ra 1.6' }, { k: 'Job Work Cost', v: formatINR(22500) }, { k: 'Returned On', v: '6 Oct 2026' }
              ]
            },
            {
              step: 5, badge: 'Assembled', title: 'Pump assembled', ref: 'SP5-1043', date: '19 Nov 2026 · final step',
              heading: 'STEP 5 · FINAL ASSEMBLY & ETCHING', subHeading: 'Station ASY-01 · Operator U-PRD-01',
              statusBadge: 'Assembly Completed', note: 'Verified ready for shipment',
              actions: ['Open Work Order'],
              kv: [
                { k: 'Work Order', v: 'WO-2026-899' }, { k: 'Serial Number', v: 'SP5-1043' }, { k: 'Motor Serial', v: 'MOT-26-8912' },
                { k: 'Hydro Test', v: '6.5 bar · Pass' }, { k: 'Run Current', v: '4.4 A @ 415 V' }, { k: 'Operator', v: 'U-PRD-01' },
                { k: 'Batch / Lot', v: 'LOT-2008' }, { k: 'Station', v: 'ASY-01' }, { k: 'Etched At', v: '19 Nov · 11:05' }
              ]
            }
          ],
          downstreamSteps: [
            {
              step: 1, badge: 'Completed', title: 'Work Order', ref: 'WO-2026-899', date: '15 Sep 2026',
              heading: 'STEP 1 · WORK ORDER RELEASE', subHeading: 'WO-2026-899 · Production Planner',
              statusBadge: 'Released', note: '50 self-priming pumps scheduled',
              actions: ['Open Work Order'],
              kv: [
                { k: 'Work Order', v: 'WO-2026-899' }, { k: 'Station', v: 'ASY-01' }, { k: 'Planned Qty', v: '50 units' },
                { k: 'Model', v: 'KORVA-SPL-100' }, { k: 'Batch / Lot', v: 'LOT-2008' }, { k: 'Released By', v: 'Production Planner' },
                { k: 'Priority', v: 'High' }, { k: 'Material Ready', v: '100%' }, { k: 'Release Date', v: '15 Sep 2026' }
              ]
            },
            {
              step: 2, badge: 'Returned', title: 'Job Work Cycle', ref: 'DC-OUT-215', date: '22 Sep → 6 Oct',
              heading: 'STEP 2 · SUBCONTRACT CYCLE', subHeading: 'DC-OUT-215 · Sri Venkateswara',
              statusBadge: 'Reconciled', note: 'All 50 casings bored on time',
              actions: ['Open Challan'],
              kv: [
                { k: 'Dispatch DC', v: 'DC-OUT-215' }, { k: 'Return DC', v: 'DC-IN-215' }, { k: 'Vendor', v: 'Sri Venkateswara' },
                { k: 'Dispatched', v: '22 Sep · 50 nos' }, { k: 'Returned', v: '6 Oct · 50 nos' }, { k: 'Cycle Time', v: '14 days' },
                { k: 'Scrap', v: '0 nos' }, { k: 'Finish', v: 'Ra 1.6' }, { k: 'QC Status', v: 'Passed' }
              ]
            },
            {
              step: 3, badge: 'Completed', title: 'Pump Assembly', ref: 'Lot QC-428 · SP5-1043', date: '19 Nov 2026',
              heading: 'STEP 3 · ASSEMBLY & HYDRO TEST', subHeading: 'SP5-1043 · Station ASY-01',
              statusBadge: 'Passed', note: 'Hydro test passed at 6.5 bar',
              actions: ['Open Assembly Log'],
              kv: [
                { k: 'Serial Number', v: 'SP5-1043' }, { k: 'Station', v: 'ASY-01' }, { k: 'Operator', v: 'U-PRD-01' },
                { k: 'Hydro Test', v: 'Passed · 6.5 bar' }, { k: '2D Laser Mark', v: 'Verified' }, { k: 'Motor Serial', v: 'MOT-26-8912' },
                { k: 'Batch / Lot', v: 'LOT-2008' }, { k: 'Sign-off', v: 'Divya P.' }, { k: 'Completed', v: '19 Nov · 11:05' }
              ]
            },
            {
              step: 4, badge: 'In Stock', title: 'FG Inventory', ref: 'FG-WH-01 · Bin B-06', date: '19 Nov 2026',
              heading: 'STEP 4 · FINISHED GOODS INVENTORY', subHeading: 'FG-WH-01 · Finished Goods Warehouse',
              statusBadge: 'In Stock', note: 'Available for dispatch allocation',
              actions: ['Open Inventory Ledger', 'Print Bin Label'],
              kv: [
                { k: 'Serial Number', v: 'SP5-1043' }, { k: 'Warehouse Code', v: 'FG-WH-01' }, { k: 'Storage Bin', v: 'Bin B-06' },
                { k: 'Stock Status', v: 'Available (Unallocated)' }, { k: 'Put-Away Date', v: '19 Nov 2026' }, { k: 'Batch / Lot', v: 'LOT-2008' },
                { k: 'Quality Release', v: 'Passed · 6.5 bar' }, { k: 'Custodian', v: 'R-FG-01' }, { k: 'Dispatch Status', v: 'Not Dispatched' }
              ]
            },
            {
              step: 5, badge: 'Pending', title: 'Customer Dispatch', ref: 'Awaiting sales order', date: 'Not dispatched',
              heading: 'STEP 5 · CUSTOMER DISPATCH', subHeading: 'Awaiting sales order allocation',
              statusBadge: 'Pending Dispatch', note: 'No dispatch record yet',
              actions: ['Check Sales Orders'],
              kv: [
                { k: 'Sales Order', v: 'Unallocated' }, { k: 'Customer', v: 'Pending' }, { k: 'Delivery Challan', v: 'Not created' },
                { k: 'Packing Slip', v: 'Not created' }, { k: 'Carrier', v: '—' }, { k: 'Dispatch Date', v: 'Pending' },
                { k: 'Warehouse Bin', v: 'FG-WH-01 · Bin B-06' }, { k: 'Ready to Ship', v: 'Yes' }, { k: 'Status', v: 'In Stock' }
              ]
            }
          ],
          lockedLog: [
            { title: '2D code etched on casing', sub: 'Station ASY-01 · Operator U-PRD-01', time: '19 Nov · 11:05' },
            { title: 'Dimension check passed (50 of 50)', sub: 'Report QC-428 · no deviations', time: '2 Sep · 15:20' },
            { title: 'CEO approved PO-2026-524', sub: `Flowtech Admin · ${formatINR(142500)}`, time: '17 Aug · 10:12' }
          ],
          downstreamLog: [
            { title: 'Received into FG-WH-01 (Bin B-06)', sub: 'FG Storekeeper R-FG-01 · 1 unit', time: '19 Nov · 11:30' },
            { title: 'Assembly & hydro test passed', sub: 'Station ASY-01 · Operator U-PRD-01', time: '19 Nov · 11:05' },
            { title: 'Job work returned (50 of 50 nos)', sub: 'DC-IN-215 · Sri Venkateswara', time: '6 Oct · 13:45' },
            { title: 'Work order WO-2026-899 released', sub: 'Production Planner · 50 units', time: '15 Sep · 09:40' }
          ],
          exceptions: [
            { text: 'All upstream & job work quantities reconciled (50/50)', badge: 'Verified', tone: 'green' },
            { text: 'Customer dispatch / delivery challan pending', badge: 'In Stock', tone: 'amber' }
          ]
        }
      }
    },

    mrp: {
      readyPct: 88,
      shortItems: 8,
      proposals: 36,
      proposalsNote: '32 buy, 3 make, 1 subcontract',
      exceptions: 214,
      exceptionsBtn: 121,
      lowStockCount: 3
    }
  };

  function getApprovalCounts() {
    const tabs = ['items', 'boms', 'vendors', 'pos', 'oas', 'forecasts'];
    const pendingByTab = {};
    const statusByTab = {};
    let pendingTotal = 0;

    tabs.forEach((t) => {
      pendingByTab[t] = 0;
      statusByTab[t] = { pending: 0, approved: 0, inactive: 0, obsolete: 0 };
    });

    store.approvals.forEach((rec) => {
      if (!statusByTab[rec.tab]) return;
      statusByTab[rec.tab][rec.status] = (statusByTab[rec.tab][rec.status] || 0) + 1;
      if (rec.status === 'pending') {
        pendingByTab[rec.tab] += 1;
        pendingTotal += 1;
      }
    });

    return { pendingByTab, statusByTab, pendingTotal };
  }

  function getAlertCounts() {
    let critical = 0;
    let warning = 0;
    store.alerts.forEach((a) => {
      if (a.status === 'open') {
        if (a.severity === 'critical') critical += 1;
        else warning += 1;
      }
    });
    return {
      openTotal: critical + warning,
      critical,
      warning,
      resolvedToday: store.resolvedAlerts.length
    };
  }

  function getPeriodData() {
    return store.periodData[store.period] || store.periodData.month;
  }

  window.SB.store = store;
  window.SB.formatINR = formatINR;
  window.SB.formatCr = formatCr;
  window.SB.formatL = formatL;
  window.SB.esc = esc;
  window.SB.currentTimeHHMM = currentTimeHHMM;
  window.SB.getApprovalCounts = getApprovalCounts;
  window.SB.getAlertCounts = getAlertCounts;
  window.SB.getPeriodData = getPeriodData;
})();
