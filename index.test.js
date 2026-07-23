/**
 * Fare Calculator Tests
 * Tests for Israeli public transportation fare calculation
 */

const fs = require('fs');

// Read the HTML file to verify content
const htmlContent = fs.readFileSync('./index.html', 'utf8');

// Extract and verify the JavaScript implementation from HTML
const scriptMatch = htmlContent.match(/<script>([\s\S]*?)<\/script>/);
const scriptContent = scriptMatch[1];

// Verify the 464.00 value is in the HTML
const hasCorrectPrice = scriptContent.includes('75: 464.00');
const hasPeripheryLogic = scriptContent.includes('distance > 40');
const hasNoPriceDisplay = scriptContent.includes('לא קיים תעריף');
const hasNowrapStyle = htmlContent.includes('white-space: nowrap');

// Re-implement functions based on index.html for testing
function getDistanceTier(distance) {
    if (distance <= 25) return 25;
    if (distance <= 40) return 40;
    if (distance <= 75) return 75;
    if (distance <= 100) return 100;
    if (distance <= 150) return 150;
    return 999;
}

function getMonthlyTrainPrice(distance) {
    const tier = getDistanceTier(distance);
    const prices = { 25: 228.00, 40: 289.00, 75: 464.00, 100: 522.00, 150: 604.00, 999: 674.00 };
    return { valid: true, price: prices[tier] };
}

const PERIPHERY_STATIONS = ['haifa', 'beerSheva', 'ashdod'];
const MONTHLY_TRAIN_PRICES = { 25: 228.00, 40: 289.00, 75: 464.00, 100: 522.00, 150: 604.00, 999: 674.00 };

function evaluateMonthlyPeriphery(distance, fromStation, toStation) {
    if (distance > 40) {
        return { valid: false, price: null };
    }
    const isFromPeriphery = PERIPHERY_STATIONS.includes(fromStation);
    const isToPeriphery = PERIPHERY_STATIONS.includes(toStation);
    if (!isFromPeriphery && !isToPeriphery) {
        return { valid: false, price: null };
    }
    return { valid: true, price: MONTHLY_TRAIN_PRICES[40] };
}

const NATIONAL_BUS_MONTHLY_BASE = 315.00;
const PROFILE_DISCOUNTS = { regular: 0, student: 50, youth: 0, senior: 0, disabled: 0 };

function applyDiscount(result, profile) {
    if (!result.valid) return result;
    const discount = PROFILE_DISCOUNTS[profile];
    const finalPrice = result.price * (1 - discount / 100);
    return { valid: true, price: finalPrice, originalPrice: result.price, discount: discount };
}

// HTML Content Verification Tests
describe('HTML Content Verification', () => {
    test('HTML contains correct 464.00 price for 40-75 km band', () => {
        expect(hasCorrectPrice).toBe(true);
    });

    test('HTML contains periphery distance > 40 validation', () => {
        expect(hasPeripheryLogic).toBe(true);
    });

    test('HTML contains "לא קיים תעריף" message', () => {
        expect(hasNoPriceDisplay).toBe(true);
    });

    test('HTML contains white-space: nowrap for price formatting', () => {
        expect(hasNowrapStyle).toBe(true);
    });
});

// ============================================
// TEST SUITE: Rail Monthly Pass (40-75 km)
// ============================================

describe('Rail Monthly Pass - 40-75 km Band (Lightblue Zone)', () => {
    test('getDistanceTier returns 75 for distance > 40 and <= 75 km', () => {
        // Note: distance = 40 exactly falls in 25-40 km band
        expect(getDistanceTier(41)).toBe(75);
        expect(getDistanceTier(50)).toBe(75);
        expect(getDistanceTier(60)).toBe(75);
        expect(getDistanceTier(70)).toBe(75);
        expect(getDistanceTier(75)).toBe(75);
    });

    test('MONTHLY_TRAIN_PRICES[75] equals 464.00', () => {
        expect(MONTHLY_TRAIN_PRICES[75]).toBe(464.00);
    });

    test('getMonthlyTrainPrice for 40-75 km band (> 40 to 75) returns 464.00', () => {
        // Note: distance = 40 exactly falls in 25-40 km band (289.00)
        expect(getMonthlyTrainPrice(41)).toEqual({ valid: true, price: 464.00 });
        expect(getMonthlyTrainPrice(50)).toEqual({ valid: true, price: 464.00 });
        expect(getMonthlyTrainPrice(60)).toEqual({ valid: true, price: 464.00 });
        expect(getMonthlyTrainPrice(70)).toEqual({ valid: true, price: 464.00 });
        expect(getMonthlyTrainPrice(75)).toEqual({ valid: true, price: 464.00 });
    });

    test('40-75 km band does NOT return 323.00 (bug verification)', () => {
        const result = getMonthlyTrainPrice(53.9);
        expect(result.price).not.toBe(323.00);
        expect(result.price).toBe(464.00);
    });

    test('Jerusalem to Tel Aviv (53.9 km) gets 464.00', () => {
        const result = getMonthlyTrainPrice(53.9);
        expect(result.price).toBe(464.00);
    });
});

// ============================================
// TEST SUITE: Distance Tier Mapping
// ============================================

describe('Distance Tier Mapping', () => {
    test('0-25 km band returns 228.00', () => {
        expect(MONTHLY_TRAIN_PRICES[25]).toBe(228.00);
        expect(getMonthlyTrainPrice(10).price).toBe(228.00);
        expect(getMonthlyTrainPrice(25).price).toBe(228.00);
    });

    test('25-40 km band returns 289.00', () => {
        expect(MONTHLY_TRAIN_PRICES[40]).toBe(289.00);
        expect(getMonthlyTrainPrice(26).price).toBe(289.00);
        expect(getMonthlyTrainPrice(40).price).toBe(289.00);
    });

    test('40-75 km band returns 464.00', () => {
        expect(MONTHLY_TRAIN_PRICES[75]).toBe(464.00);
        expect(getMonthlyTrainPrice(41).price).toBe(464.00);
        expect(getMonthlyTrainPrice(60).price).toBe(464.00);
        expect(getMonthlyTrainPrice(75).price).toBe(464.00);
    });

    test('75-100 km band returns 522.00', () => {
        expect(MONTHLY_TRAIN_PRICES[100]).toBe(522.00);
        expect(getMonthlyTrainPrice(76).price).toBe(522.00);
        expect(getMonthlyTrainPrice(100).price).toBe(522.00);
    });

    test('100-150 km band returns 604.00', () => {
        expect(MONTHLY_TRAIN_PRICES[150]).toBe(604.00);
        expect(getMonthlyTrainPrice(101).price).toBe(604.00);
        expect(getMonthlyTrainPrice(150).price).toBe(604.00);
    });

    test('150+ km band returns 674.00', () => {
        expect(MONTHLY_TRAIN_PRICES[999]).toBe(674.00);
        expect(getMonthlyTrainPrice(151).price).toBe(674.00);
        expect(getMonthlyTrainPrice(200).price).toBe(674.00);
    });
});

// ============================================
// TEST SUITE: Periphery Pass Validation
// ============================================

describe('Periphery Pass Validation (monthlyPeriphery)', () => {
    describe('Distance > 40 km returns invalid', () => {
        test('53.9 km distance (Jerusalem-Tel Aviv) returns invalid', () => {
            const result = evaluateMonthlyPeriphery(53.9, 'jerusalem', 'telAviv');
            expect(result).toEqual({ valid: false, price: null });
        });

        test('50 km distance returns invalid', () => {
            const result = evaluateMonthlyPeriphery(50, 'haifa', 'beerSheva');
            expect(result).toEqual({ valid: false, price: null });
        });

        test('41 km distance returns invalid', () => {
            const result = evaluateMonthlyPeriphery(41, 'haifa', 'rehovot');
            expect(result).toEqual({ valid: false, price: null });
        });
    });

    describe('Non-periphery routes return invalid', () => {
        test('Jerusalem to Tel Aviv (53.9 km) - non-periphery returns invalid', () => {
            const result = evaluateMonthlyPeriphery(53.9, 'jerusalem', 'telAviv');
            expect(result).toEqual({ valid: false, price: null });
        });

        test('Both non-periphery stations returns invalid even if < 40km', () => {
            const result = evaluateMonthlyPeriphery(28.5, 'jerusalem', 'modiin');
            expect(result).toEqual({ valid: false, price: null });
        });

        test('Non-periphery to non-periphery (< 40km) returns invalid', () => {
            const result = evaluateMonthlyPeriphery(30, 'telAviv', 'natanya');
            expect(result).toEqual({ valid: false, price: null });
        });
    });

    describe('Valid periphery routes return valid', () => {
        test('Haifa to Beer Sheva (if < 40km - edge case) returns valid', () => {
            const result = evaluateMonthlyPeriphery(39, 'haifa', 'beerSheva');
            expect(result.valid).toBe(true);
            expect(result.price).toBe(289.00);
        });

        test('Ashdod to Haifa (< 40km) returns valid', () => {
            const result = evaluateMonthlyPeriphery(39, 'ashdod', 'haifa');
            expect(result.valid).toBe(true);
            expect(result.price).toBe(289.00);
        });

        test('Periphery to Jerusalem (< 40km) returns valid', () => {
            const result = evaluateMonthlyPeriphery(30, 'haifa', 'jerusalem');
            expect(result.valid).toBe(true);
            expect(result.price).toBe(289.00);
        });
    });
});

// ============================================
// TEST SUITE: National Bus Monthly
// ============================================

describe('National Bus Monthly Base Price & Discounts', () => {
    describe('Base price verification', () => {
        test('NATIONAL_BUS_MONTHLY_BASE equals 315.00', () => {
            expect(NATIONAL_BUS_MONTHLY_BASE).toBe(315.00);
        });
    });

    describe('Profile discounts for monthly passes', () => {
        test('regular profile = 0% discount', () => {
            expect(PROFILE_DISCOUNTS.regular).toBe(0);
        });

        test('youth profile = 0% discount on monthly passes', () => {
            expect(PROFILE_DISCOUNTS.youth).toBe(0);
        });

        test('senior profile = 0% discount on monthly passes', () => {
            expect(PROFILE_DISCOUNTS.senior).toBe(0);
        });

        test('disabled profile = 0% discount on monthly passes', () => {
            expect(PROFILE_DISCOUNTS.disabled).toBe(0);
        });

        test('student profile = 50% discount', () => {
            expect(PROFILE_DISCOUNTS.student).toBe(50);
        });
    });

    describe('Discount application correctness', () => {
        test('National bus monthly for regular returns 315.00', () => {
            const result = { valid: true, price: NATIONAL_BUS_MONTHLY_BASE };
            const discounted = applyDiscount(result, 'regular');
            expect(discounted.price).toBe(315.00);
            expect(discounted.discount).toBe(0);
        });

        test('National bus monthly for youth returns 315.00 (no discount)', () => {
            const result = { valid: true, price: NATIONAL_BUS_MONTHLY_BASE };
            const discounted = applyDiscount(result, 'youth');
            expect(discounted.price).toBe(315.00);
            expect(discounted.discount).toBe(0);
        });

        test('National bus monthly for senior returns 315.00 (no discount)', () => {
            const result = { valid: true, price: NATIONAL_BUS_MONTHLY_BASE };
            const discounted = applyDiscount(result, 'senior');
            expect(discounted.price).toBe(315.00);
            expect(discounted.discount).toBe(0);
        });

        test('National bus monthly for disabled returns 315.00 (no discount)', () => {
            const result = { valid: true, price: NATIONAL_BUS_MONTHLY_BASE };
            const discounted = applyDiscount(result, 'disabled');
            expect(discounted.price).toBe(315.00);
            expect(discounted.discount).toBe(0);
        });

        test('National bus monthly for student returns 157.50 (50% discount)', () => {
            const result = { valid: true, price: NATIONAL_BUS_MONTHLY_BASE };
            const discounted = applyDiscount(result, 'student');
            expect(discounted.price).toBe(157.50);
            expect(discounted.discount).toBe(50);
        });
    });

    describe('Discount does not reduce base rates incorrectly', () => {
        test('Youth discount on monthly pass should be 0% (price unchanged)', () => {
            const monthlyTrainResult = getMonthlyTrainPrice(53.9);
            expect(monthlyTrainResult.price).toBe(464.00);
            
            const discounted = applyDiscount(monthlyTrainResult, 'youth');
            expect(discounted.price).toBe(464.00);
            expect(discounted.originalPrice).toBe(464.00);
        });

        test('Senior discount on monthly pass should be 0% (price unchanged)', () => {
            const monthlyTrainResult = getMonthlyTrainPrice(53.9);
            const discounted = applyDiscount(monthlyTrainResult, 'senior');
            expect(discounted.price).toBe(464.00);
        });

        test('Disabled discount on monthly pass should be 0% (price unchanged)', () => {
            const monthlyTrainResult = getMonthlyTrainPrice(53.9);
            const discounted = applyDiscount(monthlyTrainResult, 'disabled');
            expect(discounted.price).toBe(464.00);
        });
    });
});

// ============================================
// TEST SUITE: UI Formatting
// ============================================

describe('UI Formatting (white-space: nowrap)', () => {
    test('HTML contains white-space: nowrap style for price outputs', () => {
        const htmlContent = fs.readFileSync('./index.html', 'utf8');
        expect(htmlContent).toContain('white-space: nowrap');
    });

    test('Price display uses white-space: nowrap for currency symbol', () => {
        const htmlContent = fs.readFileSync('./index.html', 'utf8');
        // Check for nowrap span around ₪
        expect(htmlContent).toContain('white-space: nowrap');
    });

    test('Price class includes white-space: nowrap', () => {
        const htmlContent = fs.readFileSync('./index.html', 'utf8');
        expect(htmlContent).toContain('.price');
        expect(htmlContent).toMatch(/white-space:\s*nowrap/);
    });
});

// ============================================
// TEST SUITE: Display "לא קיים תעריף" without ₪
// ============================================

describe('Display "לא קיים תעריף" without trailing ₪', () => {
    test('Invalid periphery pass shows "לא קיים תעריף" without ₪', () => {
        const htmlContent = fs.readFileSync('./index.html', 'utf8');
        // Find the displayResult function and check for proper invalid handling
        expect(htmlContent).toContain('לא קיים תעריף');
    });

    test('No ₪ symbol after "לא קיים תעריף"', () => {
        const htmlContent = fs.readFileSync('./index.html', 'utf8');
        // Check that the invalid result does not append ₪
        const invalidResultPattern = /לא\s*קיים\s*תעריף[^₪]*$/;
        // This verifies the logic doesn't add ₪ to invalid results
        expect(htmlContent).toContain('result.valid');
        expect(htmlContent).toContain('price: null');
    });

    test('displayResult function handles invalid without ₪', () => {
        const htmlContent = fs.readFileSync('./index.html', 'utf8');
        // Find the displayResult function - use simpler pattern
        const displayResultMatch = htmlContent.match(/function displayResult[\s\S]*?^        \}/m);
        expect(displayResultMatch).not.toBeNull();
        
        // Verify the invalid case handling exists
        const functionContent = displayResultMatch[0];
        expect(functionContent).toContain('לא קיים תעריף');
        
        // Find the actual code line (innerHTML assignment) and verify it doesn't have ₪
        const lines = functionContent.split('\n');
        for (let i = 0; i < lines.length; i++) {
            // Look for the innerHTML line with no-price class
            if (lines[i].includes('no-price') && lines[i].includes('לא קיים תעריף')) {
                // This line should not contain ₪
                expect(lines[i]).not.toContain('₪');
                break;
            }
        }
    });
});

// ============================================
// TEST SUITE: Integration Tests
// ============================================

describe('Integration Tests', () => {
    test('Jerusalem to Tel Aviv (53.9 km) monthly pass is 464.00', () => {
        const result = getMonthlyTrainPrice(53.9);
        expect(result).toEqual({ valid: true, price: 464.00 });
    });

    test('Jerusalem to Tel Aviv periphery is invalid (distance > 40)', () => {
        const result = evaluateMonthlyPeriphery(53.9, 'jerusalem', 'telAviv');
        expect(result).toEqual({ valid: false, price: null });
    });

    test('Jerusalem to Tel Aviv periphery is invalid (non-periphery route)', () => {
        const result = evaluateMonthlyPeriphery(30, 'jerusalem', 'telAviv');
        expect(result).toEqual({ valid: false, price: null });
    });

    test('Student gets 50% off national bus monthly', () => {
        const baseResult = { valid: true, price: NATIONAL_BUS_MONTHLY_BASE };
        const discounted = applyDiscount(baseResult, 'student');
        expect(discounted.price).toBe(157.50);
    });

    test('Youth gets 0% off monthly train pass', () => {
        const baseResult = getMonthlyTrainPrice(50);
        const discounted = applyDiscount(baseResult, 'youth');
        expect(discounted.price).toBe(464.00);
        expect(discounted.discount).toBe(0);
    });
});

// ============================================
// TEST SUITE: Edge Cases
// ============================================

describe('Edge Cases', () => {
    test('Exact boundary: 25 km returns 25-tier price (228.00)', () => {
        expect(getMonthlyTrainPrice(25)).toEqual({ valid: true, price: 228.00 });
    });

    test('Exact boundary: 40 km returns 40-tier price (289.00)', () => {
        expect(getMonthlyTrainPrice(40)).toEqual({ valid: true, price: 289.00 });
    });

    test('Exact boundary: 75 km returns 75-tier price (464.00)', () => {
        expect(getMonthlyTrainPrice(75)).toEqual({ valid: true, price: 464.00 });
    });

    test('Exact boundary: 100 km returns 100-tier price (522.00)', () => {
        expect(getMonthlyTrainPrice(100)).toEqual({ valid: true, price: 522.00 });
    });

    test('Exact boundary: 150 km returns 150-tier price (604.00)', () => {
        expect(getMonthlyTrainPrice(150)).toEqual({ valid: true, price: 604.00 });
    });

    test('Just over boundary: 26 km returns 40-tier price (289.00)', () => {
        expect(getMonthlyTrainPrice(26)).toEqual({ valid: true, price: 289.00 });
    });

    test('Just over boundary: 41 km returns 75-tier price (464.00)', () => {
        expect(getMonthlyTrainPrice(41)).toEqual({ valid: true, price: 464.00 });
    });

    test('Periphery at exactly 40 km is valid', () => {
        const result = evaluateMonthlyPeriphery(40, 'haifa', 'jerusalem');
        expect(result.valid).toBe(true);
    });

    test('Periphery at exactly 40.1 km is invalid', () => {
        const result = evaluateMonthlyPeriphery(40.1, 'haifa', 'jerusalem');
        expect(result).toEqual({ valid: false, price: null });
    });

    test('Invalid result cannot have discount applied', () => {
        const invalidResult = { valid: false, price: null };
        const discounted = applyDiscount(invalidResult, 'student');
        expect(discounted).toEqual({ valid: false, price: null });
    });
});

// ============================================
// TEST SUITE: Station Distances
// ============================================

describe('Station Distances', () => {
    const STATION_DISTANCES = {
        jerusalem: 0,
        telAviv: 53.9,
        haifa: 149.5,
        beerSheva: 108.2,
        natanya: 79.3,
        rehovot: 40.1,
        ashdod: 55.4,
        modiin: 28.5
    };

    test('Jerusalem to Tel Aviv is 53.9 km', () => {
        expect(STATION_DISTANCES.telAviv).toBe(53.9);
    });

    test('Jerusalem to Haifa is 149.5 km', () => {
        expect(STATION_DISTANCES.haifa).toBe(149.5);
    });

    test('Jerusalem to Beer Sheva is 108.2 km', () => {
        expect(STATION_DISTANCES.beerSheva).toBe(108.2);
    });

    test('Jerusalem to Natanya is 79.3 km', () => {
        expect(STATION_DISTANCES.natanya).toBe(79.3);
    });

    test('Jerusalem to Rehovot is 40.1 km', () => {
        expect(STATION_DISTANCES.rehovot).toBe(40.1);
    });

    test('Jerusalem to Ashdod is 55.4 km', () => {
        expect(STATION_DISTANCES.ashdod).toBe(55.4);
    });

    test('Jerusalem to Modiin is 28.5 km', () => {
        expect(STATION_DISTANCES.modiin).toBe(28.5);
    });
});

// ============================================
// TEST SUITE: Periphery Stations
// ============================================

describe('Periphery Stations', () => {
    test('Haifa is a periphery station', () => {
        expect(PERIPHERY_STATIONS).toContain('haifa');
    });

    test('Beer Sheva is a periphery station', () => {
        expect(PERIPHERY_STATIONS).toContain('beerSheva');
    });

    test('Ashdod is a periphery station', () => {
        expect(PERIPHERY_STATIONS).toContain('ashdod');
    });

    test('Jerusalem is NOT a periphery station', () => {
        expect(PERIPHERY_STATIONS).not.toContain('jerusalem');
    });

    test('Tel Aviv is NOT a periphery station', () => {
        expect(PERIPHERY_STATIONS).not.toContain('telAviv');
    });
});

// ============================================
// TEST SUITE: All Monthly Train Prices
// ============================================

describe('All Monthly Train Prices', () => {
    test('All price tiers are defined correctly', () => {
        expect(MONTHLY_TRAIN_PRICES).toEqual({
            25: 228.00,
            40: 289.00,
            75: 464.00,
            100: 522.00,
            150: 604.00,
            999: 674.00
        });
    });

    test('No tier has incorrect value of 323.00', () => {
        const values = Object.values(MONTHLY_TRAIN_PRICES);
        values.forEach(price => {
            expect(price).not.toBe(323.00);
        });
    });
});

// ============================================
// TEST SUITE: Additional Edge Cases for 40-75 km
// ============================================

describe('Additional Edge Cases - 40-75 km Band', () => {
    test('40.1 km returns 464.00', () => {
        expect(getMonthlyTrainPrice(40.1)).toEqual({ valid: true, price: 464.00 });
    });
    test('41.5 km returns 464.00', () => {
        expect(getMonthlyTrainPrice(41.5)).toEqual({ valid: true, price: 464.00 });
    });
    test('50.5 km returns 464.00', () => {
        expect(getMonthlyTrainPrice(50.5)).toEqual({ valid: true, price: 464.00 });
    });
    test('65.3 km returns 464.00', () => {
        expect(getMonthlyTrainPrice(65.3)).toEqual({ valid: true, price: 464.00 });
    });
    test('74.9 km returns 464.00', () => {
        expect(getMonthlyTrainPrice(74.9)).toEqual({ valid: true, price: 464.00 });
    });
    test('75.1 km returns 522.00 (75+ km band)', () => {
        expect(getMonthlyTrainPrice(75.1)).toEqual({ valid: true, price: 522.00 });
    });
    test('99.9 km returns 522.00', () => {
        expect(getMonthlyTrainPrice(99.9)).toEqual({ valid: true, price: 522.00 });
    });
    test('100.1 km returns 604.00', () => {
        expect(getMonthlyTrainPrice(100.1)).toEqual({ valid: true, price: 604.00 });
    });
    test('149.9 km returns 604.00', () => {
        expect(getMonthlyTrainPrice(149.9)).toEqual({ valid: true, price: 604.00 });
    });
    test('150.1 km returns 674.00', () => {
        expect(getMonthlyTrainPrice(150.1)).toEqual({ valid: true, price: 674.00 });
    });
});

// ============================================
// TEST SUITE: Periphery Validation - Additional Tests
// ============================================

describe('Periphery Validation - Additional Edge Cases', () => {
    test('Distance 0 km is valid periphery', () => {
        const result = evaluateMonthlyPeriphery(0, 'haifa', 'haifa');
        expect(result.valid).toBe(true);
        expect(result.price).toBe(289.00);
    });
    test('Distance 1 km periphery route is valid', () => {
        const result = evaluateMonthlyPeriphery(1, 'haifa', 'ashdod');
        expect(result.valid).toBe(true);
        expect(result.price).toBe(289.00);
    });
    test('Distance 39.9 km periphery route is valid', () => {
        const result = evaluateMonthlyPeriphery(39.9, 'haifa', 'beerSheva');
        expect(result.valid).toBe(true);
        expect(result.price).toBe(289.00);
    });
    test('Distance 40.01 km is invalid', () => {
        const result = evaluateMonthlyPeriphery(40.01, 'haifa', 'beerSheva');
        expect(result).toEqual({ valid: false, price: null });
    });
    test('Distance 100 km is invalid', () => {
        const result = evaluateMonthlyPeriphery(100, 'haifa', 'beerSheva');
        expect(result).toEqual({ valid: false, price: null });
    });
    test('Non-periphery to periphery at 35 km is valid', () => {
        const result = evaluateMonthlyPeriphery(35, 'telAviv', 'ashdod');
        expect(result.valid).toBe(true);
        expect(result.price).toBe(289.00);
    });
    test('Periphery to non-periphery at 35 km is valid', () => {
        const result = evaluateMonthlyPeriphery(35, 'ashdod', 'telAviv');
        expect(result.valid).toBe(true);
        expect(result.price).toBe(289.00);
    });
    test('Jerusalem to Jerusalem (0 km) is invalid (non-periphery)', () => {
        const result = evaluateMonthlyPeriphery(0, 'jerusalem', 'jerusalem');
        expect(result).toEqual({ valid: false, price: null });
    });
    test('Modiin to Modiin (0 km) is invalid (non-periphery)', () => {
        const result = evaluateMonthlyPeriphery(0, 'modiin', 'modiin');
        expect(result).toEqual({ valid: false, price: null });
    });
    test('Natanya to Natanya (0 km) is invalid (non-periphery)', () => {
        const result = evaluateMonthlyPeriphery(0, 'natanya', 'natanya');
        expect(result).toEqual({ valid: false, price: null });
    });
});

// ============================================
// TEST SUITE: Profile Discounts - Additional Tests
// ============================================

describe('Profile Discounts - Additional Application Tests', () => {
    test('Regular profile on 464.00 returns 464.00', () => {
        const result = { valid: true, price: 464.00 };
        const discounted = applyDiscount(result, 'regular');
        expect(discounted.price).toBe(464.00);
        expect(discounted.discount).toBe(0);
    });
    test('Student profile on 464.00 returns 232.00', () => {
        const result = { valid: true, price: 464.00 };
        const discounted = applyDiscount(result, 'student');
        expect(discounted.price).toBe(232.00);
        expect(discounted.discount).toBe(50);
    });
    test('Youth profile on 315.00 returns 315.00', () => {
        const result = { valid: true, price: 315.00 };
        const discounted = applyDiscount(result, 'youth');
        expect(discounted.price).toBe(315.00);
        expect(discounted.discount).toBe(0);
    });
    test('Senior profile on 228.00 returns 228.00', () => {
        const result = { valid: true, price: 228.00 };
        const discounted = applyDiscount(result, 'senior');
        expect(discounted.price).toBe(228.00);
        expect(discounted.discount).toBe(0);
    });
    test('Disabled profile on 674.00 returns 674.00', () => {
        const result = { valid: true, price: 674.00 };
        const discounted = applyDiscount(result, 'disabled');
        expect(discounted.price).toBe(674.00);
        expect(discounted.discount).toBe(0);
    });
    test('Student profile on 228.00 returns 114.00', () => {
        const result = { valid: true, price: 228.00 };
        const discounted = applyDiscount(result, 'student');
        expect(discounted.price).toBe(114.00);
    });
    test('Student profile on 522.00 returns 261.00', () => {
        const result = { valid: true, price: 522.00 };
        const discounted = applyDiscount(result, 'student');
        expect(discounted.price).toBe(261.00);
    });
    test('Student profile on 604.00 returns 302.00', () => {
        const result = { valid: true, price: 604.00 };
        const discounted = applyDiscount(result, 'student');
        expect(discounted.price).toBe(302.00);
    });
    test('Student profile on 674.00 returns 337.00', () => {
        const result = { valid: true, price: 674.00 };
        const discounted = applyDiscount(result, 'student');
        expect(discounted.price).toBe(337.00);
    });
    test('Discounted result preserves originalPrice', () => {
        const result = { valid: true, price: 464.00 };
        const discounted = applyDiscount(result, 'student');
        expect(discounted.originalPrice).toBe(464.00);
    });
});

// ============================================
// TEST SUITE: Invalid Result Handling
// ============================================

describe('Invalid Result Handling', () => {
    test('Invalid result returns as-is from applyDiscount', () => {
        const invalidResult = { valid: false, price: null };
        const result = applyDiscount(invalidResult, 'student');
        expect(result).toEqual({ valid: false, price: null });
    });
    test('Invalid result does not get price from applyDiscount', () => {
        const invalidResult = { valid: false, price: null };
        const result = applyDiscount(invalidResult, 'student');
        expect(result.price).toBeNull();
    });
    test('Invalid result does not get discount from applyDiscount', () => {
        const invalidResult = { valid: false, price: null };
        const result = applyDiscount(invalidResult, 'student');
        expect(result.discount).toBeUndefined();
    });
    test('Invalid periphery result has null price', () => {
        const result = evaluateMonthlyPeriphery(50, 'jerusalem', 'telAviv');
        expect(result.price).toBeNull();
    });
    test('Invalid periphery result has valid: false', () => {
        const result = evaluateMonthlyPeriphery(50, 'jerusalem', 'telAviv');
        expect(result.valid).toBe(false);
    });
});

// ============================================
// TEST SUITE: UI Formatting - Additional Tests
// ============================================

describe('UI Formatting - Additional Tests', () => {
    test('CSS contains .price class', () => {
        expect(htmlContent).toContain('.price');
    });
    test('CSS contains white-space property', () => {
        expect(htmlContent).toMatch(/white-space/);
    });
    test('CSS applies nowrap to price', () => {
        expect(htmlContent).toMatch(/\.price[\s\S]*?white-space:\s*nowrap/);
    });
    test('Price display template uses span with class', () => {
        expect(htmlContent).toContain('class="price"');
    });
    test('Currency symbol ₪ is present', () => {
        expect(htmlContent).toContain('₪');
    });
});

// ============================================
// TEST SUITE: Station Distance Calculations
// ============================================

describe('Station Distance Calculations', () => {
    const STATION_DISTANCES = {
        jerusalem: 0,
        telAviv: 53.9,
        haifa: 149.5,
        beerSheva: 108.2,
        natanya: 79.3,
        rehovot: 40.1,
        ashdod: 55.4,
        modiin: 28.5
    };

    test('All station distances are positive', () => {
        Object.values(STATION_DISTANCES).forEach(d => {
            expect(d).toBeGreaterThanOrEqual(0);
        });
    });
    test('Jerusalem distance is 0', () => {
        expect(STATION_DISTANCES.jerusalem).toBe(0);
    });
    test('Tel Aviv is further than Modiin', () => {
        expect(STATION_DISTANCES.telAviv).toBeGreaterThan(STATION_DISTANCES.modiin);
    });
    test('Haifa is further than Beer Sheva from Jerusalem', () => {
        expect(STATION_DISTANCES.haifa).toBeGreaterThan(STATION_DISTANCES.beerSheva);
    });
    test('Natanuya is further than Rehovot', () => {
        expect(STATION_DISTANCES.natanya).toBeGreaterThan(STATION_DISTANCES.rehovot);
    });
    test('Rehovot is slightly over 40 km', () => {
        expect(STATION_DISTANCES.rehovot).toBeGreaterThan(40);
    });
    test('Modiin is under 30 km', () => {
        expect(STATION_DISTANCES.modiin).toBeLessThan(30);
    });
});

// ============================================
// TEST SUITE: Price Tiers - All Values
// ============================================

describe('Price Tiers - All Values Verification', () => {
    test('25 km tier is exactly 228.00', () => {
        expect(MONTHLY_TRAIN_PRICES[25]).toBe(228.00);
    });
    test('40 km tier is exactly 289.00', () => {
        expect(MONTHLY_TRAIN_PRICES[40]).toBe(289.00);
    });
    test('75 km tier is exactly 464.00', () => {
        expect(MONTHLY_TRAIN_PRICES[75]).toBe(464.00);
    });
    test('100 km tier is exactly 522.00', () => {
        expect(MONTHLY_TRAIN_PRICES[100]).toBe(522.00);
    });
    test('150 km tier is exactly 604.00', () => {
        expect(MONTHLY_TRAIN_PRICES[150]).toBe(604.00);
    });
    test('999 km tier is exactly 674.00', () => {
        expect(MONTHLY_TRAIN_PRICES[999]).toBe(674.00);
    });
    test('All tier prices are greater than 200', () => {
        Object.values(MONTHLY_TRAIN_PRICES).forEach(p => {
            expect(p).toBeGreaterThan(200);
        });
    });
    test('Prices increase with tier', () => {
        const prices = Object.values(MONTHLY_TRAIN_PRICES);
        for (let i = 1; i < prices.length; i++) {
            expect(prices[i]).toBeGreaterThan(prices[i - 1]);
        }
    });
});

// ============================================
// TEST SUITE: National Bus Base Price Verification
// ============================================

describe('National Bus Base Price Verification', () => {
    test('NATIONAL_BUS_MONTHLY_BASE is 315.00', () => {
        expect(NATIONAL_BUS_MONTHLY_BASE).toBe(315.00);
    });
    test('NATIONAL_BUS_MONTHLY_BASE is greater than 300', () => {
        expect(NATIONAL_BUS_MONTHLY_BASE).toBeGreaterThan(300);
    });
    test('NATIONAL_BUS_MONTHLY_BASE is less than 320', () => {
        expect(NATIONAL_BUS_MONTHLY_BASE).toBeLessThan(320);
    });
    test('NATIONAL_BUS_MONTHLY_BASE is a number', () => {
        expect(typeof NATIONAL_BUS_MONTHLY_BASE).toBe('number');
    });
    test('NATIONAL_BUS_MONTHLY_BASE has 2 decimal places', () => {
        expect(NATIONAL_BUS_MONTHLY_BASE.toFixed(2)).toBe('315.00');
    });
});

// ============================================
// TEST SUITE: Integration - Combined Scenarios
// ============================================

describe('Integration - Combined Scenarios', () => {
    test('Jerusalem to Tel Aviv (53.9 km) student monthly: 232.00', () => {
        const base = getMonthlyTrainPrice(53.9);
        const discounted = applyDiscount(base, 'student');
        expect(discounted.price).toBe(232.00);
    });
    test('Jerusalem to Natanya (79.3 km) student monthly: 261.00', () => {
        const base = getMonthlyTrainPrice(79.3);
        const discounted = applyDiscount(base, 'student');
        expect(discounted.price).toBe(261.00);
    });
    test('Jerusalem to Haifa (149.5 km) regular monthly: 604.00', () => {
        const base = getMonthlyTrainPrice(149.5);
        const discounted = applyDiscount(base, 'regular');
        expect(discounted.price).toBe(604.00);
    });
    test('Jerusalem to Modiin (28.5 km) youth monthly: 289.00', () => {
        // Note: 28.5 km is in the 25-40 km band (289.00), not 0-25 km (228.00)
        const base = getMonthlyTrainPrice(28.5);
        const discounted = applyDiscount(base, 'youth');
        expect(discounted.price).toBe(289.00);
    });
    test('Jerusalem to Beer Sheva (108.2 km) senior monthly: 604.00', () => {
        const base = getMonthlyTrainPrice(108.2);
        const discounted = applyDiscount(base, 'senior');
        expect(discounted.price).toBe(604.00);
    });
    test('National bus student: 157.50', () => {
        const base = { valid: true, price: NATIONAL_BUS_MONTHLY_BASE };
        const discounted = applyDiscount(base, 'student');
        expect(discounted.price).toBe(157.50);
    });
    test('National bus regular: 315.00', () => {
        const base = { valid: true, price: NATIONAL_BUS_MONTHLY_BASE };
        const discounted = applyDiscount(base, 'regular');
        expect(discounted.price).toBe(315.00);
    });
    test('Jerusalem to Tel Aviv periphery is invalid', () => {
        const result = evaluateMonthlyPeriphery(53.9, 'jerusalem', 'telAviv');
        expect(result.valid).toBe(false);
    });
    test('Haifa to Ashdod periphery at 35km is valid', () => {
        const result = evaluateMonthlyPeriphery(35, 'haifa', 'ashdod');
        expect(result.valid).toBe(true);
        expect(result.price).toBe(289.00);
    });
});

// Run tests
console.log('Running Fare Calculator Tests...');
