const StatsCard = ({ stats }) => (
  <div className="bg-linear-to-br from-blue-200/30 to-purple-200/30 rounded-2xl p-6 mx-8 my-6">
    <div className="grid grid-cols-2 gap-6">
      {stats.map((stat, index) => (
        <div key={index} className="bg-gray-400/60 rounded-2xl p-6">
          <h3 className="text-xl font-serif mb-2">{stat.label}</h3>
          <p className="text-5xl font-light">{stat.value}</p>
        </div>
      ))}
    </div>
  </div>
);

export default StatsCard;
