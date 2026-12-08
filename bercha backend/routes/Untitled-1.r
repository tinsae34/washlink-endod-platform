//@version=5
strategy("Lightning Scalper", overlay=true, default_qty_type=strategy.percent_of_equity, default_qty_value=1, commission_type=strategy.commission.percent, commission_value=0.1)

// ========== INPUT PARAMETERS ==========

// General Settings
magic_number = input.int(12345, "Magic Number", group="GENERAL SETTINGS")
slippage = input.int(1, "Slippage", group="GENERAL SETTINGS")

// Time Settings
start_hour = input.int(16, "Start Trading Hour", minval=0, maxval=23, group="TIME SETTINGS")
end_hour = input.int(22, "End Trading Hour", minval=0, maxval=23, group="TIME SETTINGS")
modification_seconds = input.int(60, "Order Modification Seconds", group="TIME SETTINGS")
t
// Money Management
lot_type = input.string("Fixed Lots", "Lot Type", options=["Fixed Lots", "Pct of Balance", "Pct of Equity", "Pct of Free Margin"], group="MONEY MANAGEMENT")
fixed_lot = input.float(1.0, "Fixed Lot Size (%)", group="MONEY MANAGEMENT")
risk_percent = input.float(2.0, "Risk Percentage", group="MONEY MANAGEMENT")

// Trade Settings (in points/pips)
delta = input.float(0.5, "Order Distance (Delta)", group="TRADE SETTINGS")
max_distance = input.float(7.0, "Max Order Distance (Theta)", group="TRADE SETTINGS")
stop_loss = input.float(10.0, "Stop Loss Size", group="TRADE SETTINGS")
max_trailing = input.float(4.0, "Trailing Stop Start (COS)", group="TRADE SETTINGS")
max_spread = input.int(5555, "Max Spread Limit", group="TRADE SETTINGS")

// ========== GLOBAL VARIABLES ==========

var float delta_x = delta
var int tick_counter = 0
var float current_spread = 0.0
var float average_spread = 0.0
var float adjusted_order_distance = 0.0
var float trailing_stop_active = 0.0
var float calculated_stop_loss = 0.0
var int last_buy_order_time = 0
var int last_sell_order_time = 0
var int last_order_time = 0
var float calculated_lot_size = 0.0

// ========== HELPER FUNCTIONS ==========

// Convert points to price
points_to_price(points) =>
    points * syminfo.mintick

// Calculate lot size based on risk management
calc_lot_size(sl_points) =>
    lot_size = 1.0
    
    if lot_type == "Fixed Lots"
        lot_size := fixed_lot
    else if lot_type == "Pct of Balance" or lot_type == "Pct of Equity" or lot_type == "Pct of Free Margin"
        // Simplified risk calculation for Pine Script
        risk_amount = strategy.equity * risk_percent / 100
        tick_value = syminfo.pointvalue
        sl_value = sl_points * tick_value
        if sl_value > 0
            lot_size := risk_amount / sl_value
    
    math.max(lot_size, 0.01)

// Calculate trailing stop
calculate_trailing_stop(price_move, min_dist, active_dist, base_dist, max_dist) =>
    if max_dist == 0
        math.max(active_dist, min_dist)
    else
        ratio = price_move / max_dist
        dynamic_dist = (active_dist - base_dist) * ratio + base_dist
        math.max(math.min(dynamic_dist, active_dist), min_dist)

// Check if current time is within trading hours
is_trading_time() =>
    current_hour = hour(time)
    if start_hour <= end_hour
        current_hour >= start_hour and current_hour <= end_hour
    else
        current_hour >= start_hour or current_hour <= end_hour

// ========== MAIN LOGIC ==========

// Update variables on each tick
tick_counter := tick_counter + 1

// Calculate spread (simplified for Pine Script)
current_spread := (high - low) / 2
average_spread := ta.ema(current_spread, 14)

// Calculate dynamic values
min_order_distance = 0.5 * syminfo.mintick
max_allowed_spread = max_spread * syminfo.mintick

adjusted_order_distance := math.max(average_spread * delta, min_order_distance)
trailing_stop_active := average_spread * max_trailing
calculated_stop_loss := math.max(average_spread * stop_loss, min_order_distance)

// Calculate lot size
calculated_lot_size := calc_lot_size(calculated_stop_loss / syminfo.mintick)

// Get current positions count
buy_positions = strategy.position_size > 0 ? 1 : 0
sell_positions = strategy.position_size < 0 ? 1 : 0

// Trading conditions
spread_ok = average_spread <= max_allowed_spread
time_ok = is_trading_time()
can_trade = spread_ok and time_ok

// ========== ENTRY LOGIC ==========

if can_trade
    current_time = time
    
    // Buy Entry Logic
    if strategy.position_size <= 0 and barstate.isconfirmed
        entry_price = close + points_to_price(adjusted_order_distance / syminfo.mintick)
        sl_price = entry_price - points_to_price(calculated_stop_loss / syminfo.mintick)
        
        strategy.entry("Buy", strategy.long, qty=calculated_lot_size, 
                      stop=entry_price, comment="Lightning Buy")
        
        if strategy.position_size > 0
            strategy.exit("Buy SL", "Buy", stop=sl_price)
    
    // Sell Entry Logic  
    if strategy.position_size >= 0 and barstate.isconfirmed
        entry_price = close - points_to_price(adjusted_order_distance / syminfo.mintick)
        sl_price = entry_price + points_to_price(calculated_stop_loss / syminfo.mintick)
        
        strategy.entry("Sell", strategy.short, qty=calculated_lot_size, 
                      stop=entry_price, comment="Lightning Sell")
        
        if strategy.position_size < 0
            strategy.exit("Sell SL", "Sell", stop=sl_price)

// ========== TRAILING STOP LOGIC ==========

if strategy.position_size != 0
    entry_price = strategy.position_avg_price
    
    if strategy.position_size > 0  // Long position
        price_move = math.max(close - entry_price, 0)
        trail_dist = calculate_trailing_stop(price_move, min_order_distance, 
                                           trailing_stop_active, 0, max_distance * syminfo.mintick)
        
        new_sl = close - trail_dist
        trigger_level = entry_price + points_to_price(trailing_stop_active / syminfo.mintick)
        
        if close > trigger_level
            strategy.exit("Buy Trail", "Buy", stop=new_sl)
    
    else if strategy.position_size < 0  // Short position
        price_move = math.max(entry_price - close, 0)
        trail_dist = calculate_trailing_stop(price_move, min_order_distance, 
                                           trailing_stop_active, 0, max_distance * syminfo.mintick)
        
        new_sl = close + trail_dist
        trigger_level = entry_price - points_to_price(trailing_stop_active / syminfo.mintick)
        
        if close < trigger_level
            strategy.exit("Sell Trail", "Sell", stop=new_sl)

// ========== EXIT CONDITIONS ==========

// Close all positions outside trading hours
if not time_ok and strategy.position_size != 0
    strategy.close_all(comment="Outside trading hours")

// Close positions if spread is too wide
if not spread_ok and strategy.position_size != 0
    strategy.close_all(comment="Spread too wide")

// ========== VISUAL ELEMENTS ==========

// Plot entry levels
buy_level = close + points_to_price(adjusted_order_distance / syminfo.mintick)
sell_level = close - points_to_price(adjusted_order_distance / syminfo.mintick)

plot(can_trade ? buy_level : na, color=color.green, style=plot.style_stepline, linewidth=1, title="Buy Level")
plot(can_trade ? sell_level : na, color=color.red, style=plot.style_stepline, linewidth=1, title="Sell Level")

// Background color for trading hours
bgcolor(time_ok ? color.new(color.blue, 95) : color.new(color.gray, 95), title="Trading Hours")

// Plot spread indicator
plot(average_spread / syminfo.mintick, color=color.orange, display=display.data_window, title="Average Spread (pips)")

// Table for information
if barstate.islast
    var table info_table = table.new(position.top_right, 2, 6, bgcolor=color.white, border_width=1)
    table.cell(info_table, 0, 0, "Parameter", text_color=color.black, text_size=size.small)
    table.cell(info_table, 1, 0, "Value", text_color=color.black, text_size=size.small)
    table.cell(info_table, 0, 1, "Position Size", text_color=color.black, text_size=size.small)
    table.cell(info_table, 1, 1, str.tostring(strategy.position_size, "#.##"), text_color=color.black, text_size=size.small)
    table.cell(info_table, 0, 2, "Avg Spread", text_color=color.black, text_size=size.small)
    table.cell(info_table, 1, 2, str.tostring(average_spread / syminfo.mintick, "#.#") + " pips", text_color=color.black, text_size=size.small)
    table.cell(info_table, 0, 3, "Trading Time", text_color=color.black, text_size=size.small)
    table.cell(info_table, 1, 3, time_ok ? "Yes" : "No", text_color=time_ok ? color.green : color.red, text_size=size.small)
    table.cell(info_table, 0, 4, "Can Trade", text_color=color.black, text_size=size.small)
    table.cell(info_table, 1, 4, can_trade ? "Yes" : "No", text_color=can_trade ? color.green : color.red, text_size=size.small)
    table.cell(info_table, 0, 5, "Lot Size", text_color=color.black, text_size=size.small)
    table.cell(info_table, 1, 5, str.tostring(calculated_lot_size, "#.##"), text_color=color.black, text_size=size.small)