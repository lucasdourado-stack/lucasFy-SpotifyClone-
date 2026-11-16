const SideBarItem = ({ link, label, icon: Icon }) => {
  return (
    <div>
      <a
        href={link}
        className="flex items-center gap-4 text-spotify-font-gray hover:text-spotify-silver transition-colors font-semibold"
      >
        {Icon && <Icon />}
        {label}
      </a>
    </div>
  );
};

export default SideBarItem;
