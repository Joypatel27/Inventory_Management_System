interface AvatarProps {
  svg: string;
}
const Avatar = ({ svg }: AvatarProps) => {
  return (
    <div className="avatar flex justify-center">
      <img src={svg} alt="auth-avatar" />
    </div>
  );
};

export default Avatar;
