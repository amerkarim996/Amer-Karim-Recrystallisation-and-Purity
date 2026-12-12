(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Recrystallisation = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function positive(v, name) {
    num(v, name);
    if (v <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return v;
  }

  function notNegative(v, name) {
    num(v, name);
    if (v < 0) throw new Error(name + ' لازم يكون موجب أو صفر');
    return v;
  }

  // how much of the crude solid came back as crystals
  function recovery(crudeMass, recoveredMass) {
    positive(crudeMass, 'كتلة المادة الخام');
    notNegative(recoveredMass, 'كتلة البلورات الناتجة');
    if (recoveredMass > crudeMass) throw new Error('كتلة البلورات أكبر من الكتلة الخام، وده مش ممكن');
    return {
      percent: recoveredMass / crudeMass * 100,
      lost: crudeMass - recoveredMass,
      crudeMass: crudeMass,
      recoveredMass: recoveredMass
    };
  }

  // the least hot solvent needed to dissolve the solid, and what stays dissolved when it cools
  function solventAndYield(massSolid, solubilityHot, solubilityCold) {
    positive(massSolid, 'كتلة المادة');
    positive(solubilityHot, 'الذوبانية في المذيب الساخن');
    positive(solubilityCold, 'الذوبانية في المذيب البارد');
    if (solubilityCold >= solubilityHot) {
      throw new Error('الذوبانية في البارد لازم تكون أقل من الساخن، وإلا مفيش بلورات');
    }
    var volumeMl = massSolid / solubilityHot * 100;      // solubilities are g per 100 mL
    var lostInMotherLiquor = solubilityCold * volumeMl / 100;
    var recovered = massSolid - lostInMotherLiquor;
    return {
      volumeMl: volumeMl,
      lostInMotherLiquor: lostInMotherLiquor,
      recovered: recovered,
      percentRecovery: recovered / massSolid * 100,
      massSolid: massSolid
    };
  }

  // the melting point as a purity test: a narrow range close to the literature value
  function meltingPoint(low, high, literature) {
    num(low, 'أول درجة انصهار'); num(high, 'آخر درجة انصهار');
    positive(literature, 'درجة الانصهار المرجعية');
    if (high < low) throw new Error('آخر درجة انصهار لازم تكون أكبر من الأولى أو تساويها');
    if (low < 0 || high > 400) throw new Error('درجة الانصهار لازم تكون بين صفر و 400 °C');
    var width = high - low;
    var nearest = Math.abs(low - literature) <= Math.abs(high - literature) ? low : high;
    var difference = Math.abs(nearest - literature);
    var pure = width <= 2 && difference <= 2;
    return {
      width: width,
      difference: difference,
      nearest: nearest,
      pure: pure,
      verdict: pure
        ? 'المدى ضيق وقريب من المرجع، فالعينة تبدو نقية'
        : (difference > 2 ? 'الدرجة بعيدة عن المرجع، فالعينة فيها شوائب' : 'المدى واسع، والده معناه إن العينة فيها شوائب')
    };
  }

  return { recovery: recovery, solventAndYield: solventAndYield, meltingPoint: meltingPoint };
}));
